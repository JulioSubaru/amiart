// Página de encomenda: monta o resumo do carrinho e a mensagem para o WhatsApp.
(function () {
  const L = window.Loja;
  const $ = id => document.getElementById(id);
  const numero = (window.AMIART_CONFIG?.WHATSAPP || '').replace(/\D/g, '');
  let produtos = {};

  function montarMensagem(nome, obs) {
    const linhas = ['Olá! Quero encomendar:', ''];
    let total = 0;
    let aCombinar = false;
    for (const [id, q] of Object.entries(L.lerCarrinho())) {
      const p = produtos[id];
      if (!p) continue;
      if (p.preco_centavos == null) {
        aCombinar = true;
        linhas.push(`- ${q}x ${p.nome} (preço a combinar)`);
      } else {
        total += p.preco_centavos * q;
        linhas.push(`- ${q}x ${p.nome} (${L.reais(p.preco_centavos)} cada)`);
      }
    }
    linhas.push('', `Total estimado: ${L.reais(total)}${aCombinar ? ' + peças a combinar' : ''}`);
    if (nome.trim()) linhas.push(`Nome: ${nome.trim()}`);
    if (obs.trim()) linhas.push(`Observações: ${obs.trim()}`);
    return {texto: linhas.join('\n'), total, aCombinar};
  }

  function renderResumo() {
    const c = L.lerCarrinho();
    const ids = Object.keys(c).filter(id => produtos[id]);
    $('vazio').hidden = ids.length > 0;
    $('conteudo').hidden = ids.length === 0;
    const ul = $('resumo');
    ul.replaceChildren(...ids.map(id => {
      const p = produtos[id];
      const li = document.createElement('li');
      li.textContent = `${c[id]}x ${p.nome}: ` + (p.preco_centavos == null ? 'a combinar' : L.reais(p.preco_centavos * c[id]));
      return li;
    }));
    const {total, aCombinar} = montarMensagem('', '');
    $('total').textContent = L.reais(total);
    $('aviso').hidden = !aCombinar;
    atualizarLink();
  }

  function atualizarLink() {
    const form = $('formEncomenda');
    const {texto} = montarMensagem(form.elements.nome.value, form.elements.obs.value);
    const btn = $('btnWhatsapp');
    if (!numero) {
      btn.href = '#';
      btn.textContent = 'WhatsApp ainda não configurado (js/config.js)';
      return;
    }
    btn.href = 'https://wa.me/' + numero + '?text=' + encodeURIComponent(texto);
  }

  $('formEncomenda').addEventListener('input', atualizarLink);

  (async () => {
    if (!L.configurado) {
      $('conteudo').hidden = true;
      $('vazio').textContent = 'Loja ainda não conectada ao Supabase (js/config.js).';
      $('vazio').hidden = false;
      return;
    }
    try {
      const lista = await L.produtos();
      produtos = Object.fromEntries(lista.map(p => [p.id, p]));
    } catch {
      $('vazio').textContent = 'Não foi possível carregar as peças agora. Tente de novo.';
      $('vazio').hidden = false;
      return;
    }
    renderResumo();
  })();
})();
