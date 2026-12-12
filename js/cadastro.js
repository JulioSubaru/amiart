// Cadastro em etapas: email + senha → usuário → pronto.
// Sem código de verificação por enquanto (ver README para desligar a confirmação no Supabase).
(function () {
  const $ = id => document.getElementById(id);
  const S = window.Seguranca;
  const cfg = window.AMIART_CONFIG || {};
  const ETAPAS = ['etapaEmail', 'etapaUsuario', 'etapaPronto'];
  const PREFIXO = location.host + '/@';
  const configurado = cfg.SUPABASE_URL && !cfg.SUPABASE_URL.includes('SEU-PROJETO')
    && cfg.SUPABASE_ANON_KEY && !cfg.SUPABASE_ANON_KEY.includes('COLE_AQUI');

  document.querySelectorAll('.prefixo-campo > span').forEach(s => { s.textContent = PREFIXO; });

  function mostrar(id) {
    ETAPAS.forEach(e => { $(e).hidden = e !== id; });
    $('carregando').hidden = true;
    const idx = ETAPAS.indexOf(id);
    [...$('progresso').children].forEach((i, n) => i.classList.toggle('ativa', n <= idx));
    $(id).querySelector('h1').focus();
  }

  function dizer(id, texto, ruim = false) {
    const el = $(id);
    el.textContent = texto;
    el.classList.toggle('ruim', ruim);
  }

  if (!configurado) {
    $('carregando').textContent = 'Site ainda não conectado ao Supabase. Veja o README (js/config.js).';
    return;
  }

  const db = supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY, {
    auth: {persistSession: true, autoRefreshToken: true},
  });

  // ---------- Etapa 1: email e senha ----------
  const formEmail = $('formEmail');
  const btnEmail = $('btnEmail');

  function checarSenha() {
    const senha = formEmail.elements.senha.value;
    const confirma = formEmail.elements.confirma.value;
    for (const [nome, teste] of Object.entries(S.REGRAS_SENHA)) {
      formEmail.querySelector(`[data-regra="${nome}"]`).toggleAttribute('data-ok', teste(senha));
    }
    const forte = S.senhaForte(senha);
    const iguais = confirma.length > 0 && confirma === senha;
    $('dicaConfirma').textContent = confirma.length === 0 ? '' : iguais ? 'As senhas são iguais.' : 'As senhas ainda não são iguais.';
    btnEmail.disabled = !(S.emailValido(formEmail.elements.email.value) && forte && iguais);
  }
  formEmail.addEventListener('input', checarSenha);

  for (const b of document.querySelectorAll('[data-mostrar]')) {
    b.addEventListener('click', () => {
      const input = formEmail.elements[b.dataset.mostrar];
      input.type = input.type === 'text' ? 'password' : 'text';
      b.textContent = input.type === 'text' ? 'Ocultar' : 'Mostrar';
    });
  }

  formEmail.addEventListener('submit', async event => {
    event.preventDefault();
    if (btnEmail.disabled) return;
    const email = formEmail.elements.email.value.trim().toLowerCase();
    const senha = formEmail.elements.senha.value;
    btnEmail.disabled = true;
    dizer('msgEmail', 'Criando conta…');
    const {data, error} = await db.auth.signUp({email, password: senha});
    if (error) {
      dizer('msgEmail', S.erroAuth(error), true);
      checarSenha();
      return;
    }
    formEmail.elements.senha.value = '';
    formEmail.elements.confirma.value = '';
    if (!data.session) {
      dizer('msgEmail', 'A confirmação por email ainda está ligada no Supabase. Desligue em Authentication > Providers > Email (ver README).', true);
      return;
    }
    dizer('msgEmail', '');
    irParaUsuario();
  });

  // ---------- Etapa 2: usuário ----------
  const formUsuario = $('formUsuario');
  const btnUsuario = $('btnUsuario');
  const campoUsuario = formUsuario.elements.usuario;

  campoUsuario.addEventListener('input', () => {
    const limpo = S.limparUsername(campoUsuario.value);
    campoUsuario.value = limpo;
    const problema = limpo ? S.problemaUsername(limpo) : 'Escolha um usuário.';
    dizer('dicaUsuario', problema || `Seu perfil: ${PREFIXO}${limpo}`, !!problema);
    btnUsuario.disabled = !!problema;
  });

  const mensagensUsuario = {
    formato: 'Use só letras, números, ponto e _ (de 3 a 30).',
    reservado: 'Esse usuário é reservado. Escolha outro.',
    em_uso: 'Esse usuário já é de outra conta.',
    muitas_tentativas: 'Muitas tentativas nesta hora. Tente mais tarde.',
    nao_logado: 'Sua sessão expirou. Entre de novo.',
  };

  formUsuario.addEventListener('submit', async event => {
    event.preventDefault();
    if (btnUsuario.disabled) return;
    btnUsuario.disabled = true;
    dizer('msgUsuario', 'Salvando…');
    const {data, error} = await db.rpc('escolher_username', {p_username: campoUsuario.value});
    if (error) {
      dizer('msgUsuario', 'Não foi possível salvar agora. Tente de novo.', true);
      btnUsuario.disabled = false;
      return;
    }
    if (data?.ok) {
      irParaPronto();
      return;
    }
    if (data?.erro === 'ja_escolhido') {
      irParaPronto();
      return;
    }
    dizer('msgUsuario', mensagensUsuario[data?.erro] || 'Não foi possível salvar.', true);
    btnUsuario.disabled = false;
  });

  function irParaUsuario() { mostrar('etapaUsuario'); }
  function irParaPronto() { mostrar('etapaPronto'); }

  // ---------- Início: onde a pessoa parou ----------
  (async () => {
    const {data: sessao} = await db.auth.getSession();
    if (!sessao?.session) {
      mostrar('etapaEmail');
      return;
    }
    const {data: usuario} = await db.rpc('meu_username');
    if (usuario) irParaPronto();
    else irParaUsuario();
  })();
})();
