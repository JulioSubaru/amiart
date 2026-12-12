// Loja: cliente do Supabase, carrinho (no navegador) e vitrine da página inicial.
// O preço e o total vêm sempre do banco; o carrinho guarda só id e quantidade.
(function (global) {
  const cfg = global.AMIART_CONFIG || {};
  const CHAVE = 'amiart:carrinho';
  const configurado = cfg.SUPABASE_URL && !cfg.SUPABASE_URL.includes('SEU-PROJETO')
    && cfg.SUPABASE_ANON_KEY && !cfg.SUPABASE_ANON_KEY.includes('COLE_AQUI');

  const db = configurado ? global.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY) : null;

  const reais = centavos => (centavos / 100).toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'});

  function lerCarrinho() {
    try {
      const v = JSON.parse(localStorage.getItem(CHAVE) || '{}');
      return Object.fromEntries(Object.entries(v).filter(([, q]) => Number.isInteger(q) && q > 0 && q <= 50));
    } catch { return {}; }
  }
  function gravarCarrinho(c) {
    localStorage.setItem(CHAVE, JSON.stringify(c));
    atualizarContador();
  }
  function adicionar(produtoId, quantidade = 1) {
    const c = lerCarrinho();
    c[produtoId] = Math.min(50, (c[produtoId] || 0) + quantidade);
    gravarCarrinho(c);
  }
  function definir(produtoId, quantidade) {
    const c = lerCarrinho();
    if (quantidade <= 0) delete c[produtoId];
    else c[produtoId] = Math.min(50, quantidade);
    gravarCarrinho(c);
  }
  function atualizarContador() {
    const total = Object.values(lerCarrinho()).reduce((s, q) => s + q, 0);
    const el = document.getElementById('contCarrinho');
    if (el) el.textContent = total;
  }

  async function produtos() {
    const {data, error} = await db.from('produtos').select('id, nome, descricao, imagem, preco_centavos, estoque').order('ordem');
    if (error) throw error;
    return data;
  }

  // Vitrine na página inicial
  async function montarVitrine() {
    const grade = document.getElementById('grade');
    if (!grade) return;
    if (!db) { grade.textContent = 'Loja ainda não conectada ao Supabase (js/config.js).'; return; }
    try {
      const lista = await produtos();
      grade.replaceChildren(...lista.map(p => {
        // Tudo com textContent/atributos (nada de innerHTML com dados do banco)
        const art = document.createElement('article');
        art.className = 'produto';
        const img = Object.assign(document.createElement('img'), {loading: 'lazy', width: 900, height: 900});
        img.src = p.imagem;
        img.alt = p.nome;
        const info = document.createElement('div');
        info.className = 'produto-info';
        const h3 = Object.assign(document.createElement('h3'), {textContent: p.nome});
        const desc = Object.assign(document.createElement('p'), {className: 'desc', textContent: p.descricao});
        const precoEl = Object.assign(document.createElement('p'), {className: 'preco'});
        const botao = Object.assign(document.createElement('button'), {className: 'botao', type: 'button'});
        info.append(h3, desc, precoEl, botao);
        art.append(img, info);
        const semEstoque = p.estoque === 0;
        if (p.preco_centavos == null) {
          precoEl.textContent = 'Preço a definir';
          botao.remove();
        } else {
          precoEl.textContent = reais(p.preco_centavos);
          botao.textContent = semEstoque ? 'Esgotado' : 'Adicionar ao carrinho';
          botao.disabled = semEstoque;
          botao.addEventListener('click', () => {
            adicionar(p.id);
            botao.textContent = 'Adicionado ✓';
            setTimeout(() => { botao.textContent = 'Adicionar ao carrinho'; }, 1200);
          });
        }
        return art;
      }));
    } catch {
      grade.textContent = 'Não foi possível carregar as peças agora. Tente de novo em instantes.';
    }
  }

  global.Loja = {db, configurado, reais, lerCarrinho, gravarCarrinho, adicionar, definir, produtos, atualizarContador};

  document.addEventListener('DOMContentLoaded', () => {
    atualizarContador();
    montarVitrine();
  });
})(window);
