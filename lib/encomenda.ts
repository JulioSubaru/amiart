import { WHATSAPP } from "@/lib/config"

export const reais = (centavos: number) =>
  (centavos / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })

// Link do WhatsApp com a encomenda pronta. Vazio se o número não estiver configurado.
export function linkEncomenda(nome: string, precoCentavos: number | null, quantidade = 1, obs = "") {
  if (!WHATSAPP) return ""
  const preco = precoCentavos == null ? " (preço a combinar)" : ` (${reais(precoCentavos)} cada)`
  const linhas = ["Olá! Quero encomendar:", "", `- ${quantidade}x ${nome}${preco}`]
  if (obs.trim()) linhas.push("", `Observações: ${obs.trim()}`)
  return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(linhas.join("\n"))}`
}
