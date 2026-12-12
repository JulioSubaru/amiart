// Configuração pública (variáveis NEXT_PUBLIC_* ficam no Vercel e no .env.local).
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ""
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? ""
export const WHATSAPP = (process.env.NEXT_PUBLIC_WHATSAPP ?? "").replace(/\D/g, "")

export const supabaseConfigurado = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY)
