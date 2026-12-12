// Notificações rápidas (toasts). Qualquer componente do navegador chama notificar(...)
// e o <Notificacoes /> do layout mostra a mensagem.
export type TipoNotificacao = "sucesso" | "erro" | "info" | "carregando"

export type Notificacao = { id: number; texto: string; tipo: TipoNotificacao; duracao: number }

export const EVENTO_NOTIFICACAO = "amiart:notificacao"
let proximo = 1

export function notificar(texto: string, tipo: TipoNotificacao = "sucesso", duracao = tipo === "erro" ? 5000 : 3200) {
  if (typeof window === "undefined") return 0
  const n: Notificacao = { id: proximo++, texto, tipo, duracao }
  window.dispatchEvent(new CustomEvent(EVENTO_NOTIFICACAO, { detail: n }))
  return n.id
}

// Troca uma notificação "carregando" pelo resultado final
export function atualizarNotificacao(id: number, texto: string, tipo: TipoNotificacao = "sucesso") {
  if (typeof window === "undefined") return
  const n: Notificacao = { id, texto, tipo, duracao: tipo === "erro" ? 5000 : 3200 }
  window.dispatchEvent(new CustomEvent(EVENTO_NOTIFICACAO, { detail: n }))
}
