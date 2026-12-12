// Página do carrinho: mostra os itens, ajusta quantidades e cria o pedido no servidor.
(function () {
  const L = window.Loja;
  const $ = id => document.getElementById(id);

  let produtosPorId = {};

  function dizer(texto, ruim = true) {
    const el = $('msg');
    el.textContent = texto;
    el.classList.toggle('ruim', ruim);
  }

  function renderTotal() {
    const c = L.lerCarrinho();
    let total = 0;
    for (const [id, q] of Object.entries(c)) {
      const p = produtosPorId[id];
      if (p && p.preco_centavos != null) total += p.preco_centavos * q;
    }
    $('total').textContent = L.reais(total);
    return total;
  }

  function renderItens() {
    const c = L.lerCarrinho();
    const ids = Object.keys(c);
    $('vazio').hidden = ids.length > 0;
    $('conteudo').hidden = ids.length === 0;
    const ul = $('itens');
    ul.replaceChildren();
    for (const id of ids) {
      const p = produtosPorId[id];
      const li = document.createElement('li');
      li.className = 'item-carrinho';
      if (!p) {
        li.textContent = 'Peça indisponível (retire do carrinho).';
        ul.append(li);
        continue;
      }
      const img = Object.assign(document.createElement('img'), {src: p.imagem, alt: p.nome, width: 80, height: 80});
      const nome = Object.assign(document.createElement('strong'), {textContent: p.nome});
      const preco = Object.assign(document.createElement('span'), {
        textContent: p.preco_centavos == null ? 'Preço a definir' : L.reais(p.preco_centavos),
      });
      const qtd = Object.assign(document.createElement('input'), {
        type: 'number', min: 1, max: 50, value: c[id], inputMode: 'numeric',
        'aria-label': 'Quantidade de ' + p.nome,
      });
      qtd.addEventListener('change', () => {
        const v = Math.round(Number(qtd.value));
        if (v < 1) { L.definir(id, 0); }
        else L.definir(id, Math.min(50, v));
        renderItens();
      });
      const remover = Object.assign(document.createElement('button'), {
        type: 'button', className: 'mostrar', textContent: 'Remover',
      });
      remover.addEventListener('click', () => { L.definir(id, 0); renderItens(); });
      const bloco = document.createElement('div');
      bloco.className = 'info-item';
      bloco.append(nome, preco);
      li.append(img, bloco, qtd, remover);
      ul.append(li);
    }
    renderTotal();
  }

  async function carregar() {
    if (!L.configurado) { dizer('Loja ainda não conectada ao Supabase (js/config.js).'); return; }
    const ids = Object.keys(L.lerCarrinho());
    if (ids.length) {
      const lista = await L.produtos();
      produtosPorId = Object.fromEntries(lista.map(p => [p.id, p]));
    }
    renderItens();
  }

  carregar().catch(() => dizer('Não foi possível carregar o carrinho. Tente de novo.'));
})();
