# Amiart · site

Site estático (HTML/CSS/JS) com cadastro e login pelo Supabase, publicado na Vercel.

## Estrutura

- `index.html`: página inicial (história, peças, contato)
- `cadastro.html`: criar conta em 3 etapas (email + senha → usuário → pronto). Sem código de verificação por enquanto.
- `entrar.html`: login
- `js/config.js`: URL e chave **anon** do Supabase
- `js/seguranca.js`: regras de senha, usuário e mensagens de erro (mesmas do 4SHO)
- `supabase/schema.sql`: tabelas, RLS, funções e regras do servidor
- `vercel.json`: cabeçalhos de segurança (CSP, HSTS, anti-iframe)

## 1. Supabase

1. Crie um projeto em supabase.com.
2. **SQL Editor**: cole e rode `supabase/schema.sql`.
3. **Authentication > Providers > Email**: desligue **Confirm email** (por enquanto, sem código).
4. **Project Settings > API**: copie a URL e a chave **anon public** para `js/config.js`.
   Nunca use a chave `service_role` no site.

## 2. Vercel

Pelo terminal, dentro da pasta `site/`:

```bash
npm i -g vercel
vercel login
vercel --prod
```

Ou arraste a pasta `site/` no painel da Vercel (Add New > Project).

Depois, em **Supabase > Authentication > URL Configuration**, coloque o domínio da Vercel em *Site URL*.

## 3. Ajustes antes de publicar

- `index.html`: troque `SEUNUMERO` em `js/contato.js` pelo WhatsApp.
- Textos e preços: edite `index.html`.
- Domínio próprio: Vercel > Settings > Domains.

## Segurança (resumo)

- Senha: 8 a 72 caracteres, com maiúscula, minúscula, número e símbolo.
- Usuário: 3 a 30 caracteres (letras, números, `.` e `_`), sem nomes reservados, escolhido uma vez só.
- Banco: RLS ligado; ninguém escreve direto nas tabelas; a função `escolher_username` valida tudo de novo e limita 10 tentativas por hora.
- Mensagens de erro genéricas, para não revelar se um email já tem conta.
- Cabeçalhos: CSP, HSTS, `X-Frame-Options: DENY`.
