# Amiart · loja

Next.js (App Router) + TypeScript + Tailwind + componentes shadcn, com dados no Supabase.
Publicação: Vercel, a partir deste repositório.

## Rodar no computador

```bash
npm install
cp .env.example .env.local   # preencha com os valores do Supabase e do WhatsApp
npm run dev
```

Abra http://localhost:3000.

## Variáveis de ambiente

| Nome | O que é |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL do projeto (Project Settings > API) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Chave pública (publishable). Nunca a chave `service_role`. |
| `NEXT_PUBLIC_WHATSAPP` | Número com DDI e DDD, só dígitos (ex.: 5511999999999) |

Na Vercel: Project > Settings > Environment Variables, com as mesmas três.

## Banco (Supabase)

1. SQL Editor: rode `supabase/schema.sql` e depois `supabase/loja.sql`.
2. Authentication > Providers > Email: desligue **Confirm email** (por enquanto, sem código).
3. Preço e estoque das peças: Table Editor > `produtos`. Preço em centavos (8990 = R$ 89,90). Sem preço = "a combinar". Estoque 0 = esgotado.

## Estrutura

- `app/`: páginas (`/`, `/cadastro`, `/entrar`, `/carrinho`, `/encomendar`)
- `components/ui/`: componentes shadcn (`product-reveal-card` com revelação no hover, `shadcn-studio-product-list-01` com a lista, `button`)
- `components/vitrine.tsx`, `site-header.tsx`, `carrinho-itens.tsx`: partes do site
- `lib/`: Supabase, carrinho (no navegador), regras de senha e usuário, configuração
- `supabase/`: SQL do banco e das regras de segurança

## Segurança

- Senha: 8 a 72 caracteres, com maiúscula, minúscula, número e símbolo.
- Usuário: 3 a 30 caracteres (letras, números, `.` e `_`), sem nomes reservados, escolhido uma vez só.
- Banco: RLS ligado; ninguém escreve direto nas tabelas; `escolher_username` limita 10 tentativas por hora.
- Mensagens de erro genéricas, para não revelar se um email já tem conta.
- Cabeçalhos: nosniff, X-Frame-Options DENY, HSTS, Referrer-Policy, Permissions-Policy.
