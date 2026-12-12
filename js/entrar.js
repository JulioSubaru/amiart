(function () {
  const cfg = window.AMIART_CONFIG || {};
  const form = document.getElementById('formEntrar');
  const msg = document.getElementById('msgEntrar');
  const btn = document.getElementById('btnEntrar');
  if (!cfg.SUPABASE_URL || cfg.SUPABASE_URL.includes('SEU-PROJETO')) {
    msg.textContent = 'Site ainda não conectado ao Supabase (js/config.js).';
    return;
  }
  const db = supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);
  form.addEventListener('submit', async e => {
    e.preventDefault();
    btn.disabled = true;
    msg.textContent = 'Entrando…';
    const {error} = await db.auth.signInWithPassword({
      email: form.elements.email.value.trim().toLowerCase(),
      password: form.elements.senha.value,
    });
    btn.disabled = false;
    if (error) {
      msg.textContent = Seguranca.erroAuth(error);
      msg.classList.add('ruim');
      return;
    }
    const {data: usuario} = await db.rpc('meu_username');
    const voltar = new URLSearchParams(location.search).get('voltar') || '';
    // Só volta para páginas do próprio site (evita redirecionar para outro domínio)
    const destino = /^[a-z0-9_-]+\.html$/i.test(voltar) ? '/' + voltar : '/';
    location.href = usuario ? destino : '/cadastro.html';
  });
})();
