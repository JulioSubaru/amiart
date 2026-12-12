// Regras de segurança do cadastro (mesmas do 4SHO). O servidor (supabase/schema.sql) confere tudo de novo.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const USERNAME = /^[a-z0-9_][a-z0-9_.]{1,28}[a-z0-9_]$/

export const REGRAS_SENHA = {
  length: (v: string) => v.length >= 8 && v.length <= 72,
  upper: (v: string) => /[A-Z]/.test(v),
  lower: (v: string) => /[a-z]/.test(v),
  number: (v: string) => /[0-9]/.test(v),
  symbol: (v: string) => /[^A-Za-z0-9]/.test(v),
} as const

export function senhaForte(v: string) {
  return Object.values(REGRAS_SENHA).every(test => test(v))
}

export function emailValido(v: string) {
  return EMAIL.test(v.trim().toLowerCase())
}

// Normaliza o que a pessoa digita: minúsculas, sem acento, sem espaço.
export function limparUsername(v: string) {
  return v
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/^@+/, "")
    .replace(/[\s-]+/g, "_")
    .replace(/[^a-z0-9_.]/g, "")
    .slice(0, 30)
}

export function problemaUsername(v: string) {
  if (v.length < 3) return "Use pelo menos 3 caracteres."
  if (v.startsWith(".") || v.endsWith(".")) return "Não comece nem termine com ponto."
  if (!USERNAME.test(v) || v.includes("..")) return "Use só letras, números, ponto e _ (de 3 a 30)."
  return ""
}

// Mensagens genéricas: não revelam se um email já tem conta.
export function erroAuth(error: unknown) {
  const texto = String((error as { message?: string })?.message ?? error ?? "")
  if (/rate limit|too many|security purposes|after \d+ seconds/i.test(texto))
    return "Muitas tentativas. Espere alguns minutos e tente de novo."
  if (/invalid login|invalid credentials/i.test(texto)) return "Email ou senha incorretos."
  return "Não foi possível concluir agora. Tente de novo em instantes."
}
