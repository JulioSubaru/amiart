import { useSyncExternalStore } from "react"

// Carrinho no navegador: guarda só id e quantidade. Preço vem sempre do banco.
export type Carrinho = Record<string, number>
const CHAVE = "amiart:carrinho"
const EVENTO = "amiart:carrinho"

export function lerCarrinho(): Carrinho {
  if (typeof window === "undefined") return {}
  try {
    const v = JSON.parse(localStorage.getItem(CHAVE) || "{}")
    return Object.fromEntries(
      Object.entries(v).filter(([, q]) => Number.isInteger(q) && (q as number) > 0 && (q as number) <= 50),
    ) as Carrinho
  } catch {
    return {}
  }
}

export function gravarCarrinho(c: Carrinho) {
  localStorage.setItem(CHAVE, JSON.stringify(c))
  window.dispatchEvent(new Event(EVENTO))
}

export function adicionar(id: number, quantidade = 1) {
  const c = lerCarrinho()
  c[id] = Math.min(50, (c[id] || 0) + quantidade)
  gravarCarrinho(c)
}

export function definir(id: number, quantidade: number) {
  const c = lerCarrinho()
  if (quantidade <= 0) delete c[id]
  else c[id] = Math.min(50, quantidade)
  gravarCarrinho(c)
}

export function totalItens(c: Carrinho) {
  return Object.values(c).reduce((s, q) => s + q, 0)
}

export function ouvirCarrinho(cb: () => void) {
  window.addEventListener(EVENTO, cb)
  window.addEventListener("storage", cb)
  return () => {
    window.removeEventListener(EVENTO, cb)
    window.removeEventListener("storage", cb)
  }
}

export const reais = (centavos: number) =>
  (centavos / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })

// Snapshot em texto do carrinho para componentes React (evita loop de render)
export function useCarrinhoSnapshot(): string {
  return useSyncExternalStore(
    ouvirCarrinho,
    () => JSON.stringify(lerCarrinho()),
    () => "{}",
  )
}
