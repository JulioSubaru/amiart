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

function linhasCliente(c: Cliente) {
  const l = ["Meus dados:", `• Nome: ${c.nome}`, `• Idade: ${c.idade} anos`, `• Cidade: ${c.cidade}`, `• Usuário no site: @${c.username}`]
  if (c.telefone) l.push(`• WhatsApp: ${c.telefone}`)
  if (c.email) l.push(`• Email: ${c.email}`)
  return l
}

export const TIPOS_PEDIDO = ["Amigurumi personalizado", "Chaveiro", "Kit de chaveiros", "Peça de tema/festa", "Outro"] as const

// Pedido personalizado (sem peça do catálogo)
export function mensagemPersonalizada(p: {
  cliente: Cliente
  tipo: string
  ideia: string
  tamanho?: string
  cores?: string
  quantidade: number
  prazo?: string
  fotos?: string[]
}) {
  const linhas = [
    `Olá! Meu nome é ${p.cliente.nome} e eu gostaria de fazer um pedido personalizado:`,
    "",
    `• Tipo: ${p.tipo}`,
    `• Quantidade: ${p.quantidade}`,
    `• Ideia: ${p.ideia.trim()}`,
  ]
  if (p.tamanho?.trim()) linhas.push(`• Tamanho: ${p.tamanho.trim()}`)
  if (p.cores?.trim()) linhas.push(`• Cores: ${p.cores.trim()}`)
  if (p.prazo) linhas.push(`• Para quando: ${p.prazo.split("-").reverse().join("/")}`)
  linhas.push("", ...linhasCliente(p.cliente))
  if (p.fotos?.length) {
    linhas.push("", "Fotos de referência:")
    p.fotos.forEach((url, i) => linhas.push(`${i + 1}. ${url}`))
  }
  return linhas.join("\n")
}

export function linkWhatsApp(texto: string) {
  return WHATSAPP ? `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}` : ""
}
