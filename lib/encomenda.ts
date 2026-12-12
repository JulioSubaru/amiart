import { WHATSAPP } from "@/lib/config"

export const reais = (centavos: number) =>
  (centavos / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })

export type Cliente = { nome: string; idade: number; cidade: string; username: string; email?: string; telefone?: string | null }

// Mensagem da encomenda com quem está pedindo, a peça e os links das fotos de referência.
export function mensagemEncomenda(p: {
  cliente: Cliente
  peca: string
  precoCentavos: number | null
  quantidade: number
  obs?: string
  fotos?: string[]
}) {
  const preco = p.precoCentavos == null ? " (preço a combinar)" : ` (${reais(p.precoCentavos)} cada)`
  const linhas = [
    `Olá! Meu nome é ${p.cliente.nome} e eu gostaria de encomendar:`,
    "",
    `• ${p.quantidade}x ${p.peca}${preco}`,
    "",
    "Meus dados:",
    `• Nome: ${p.cliente.nome}`,
    `• Idade: ${p.cliente.idade} anos`,
    `• Cidade: ${p.cliente.cidade}`,
    `• Usuário no site: @${p.cliente.username}`,
  ]
  if (p.cliente.telefone) linhas.push(`• WhatsApp: ${p.cliente.telefone}`)
  if (p.cliente.email) linhas.push(`• Email: ${p.cliente.email}`)
  if (p.obs?.trim()) linhas.push("", `Observações: ${p.obs.trim()}`)
  if (p.fotos?.length) {
    linhas.push("", "Fotos de referência:")
    p.fotos.forEach((url, i) => linhas.push(`${i + 1}. ${url}`))
  }
  return linhas.join("\n")
}

export function linkWhatsApp(texto: string) {
  return WHATSAPP ? `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}` : ""
}
