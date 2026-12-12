// Só aceita voltar para páginas internas conhecidas (evita redirecionar para outro site).
export function destinoSeguro(v: string | null | undefined) {
  const s = v ?? ""
  return /^\/(?:[a-z0-9-]+(?:\/[a-z0-9-]+)?)?$/i.test(s) ? s || "/" : "/"
}
