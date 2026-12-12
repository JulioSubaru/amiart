# Amiart · site

Site estático (HTML/CSS/JS) com cadastro e login pelo Supabase, publicado na Vercel.

## Estrutura

- `index.html`: página inicial (história, peças, contato)
- `cadastro.html`: criar conta em 3 etapas (email + senha → usuário → pronto). Sem código de verificação por enquanto.
- `entrar.html`: login
- `js/config.js`: URL e chave **anon** do Supabase
- `js/seguranca.js`: regras de senha, usuário e mensagens de erro (mesmas do 4SHO)
- `supabase/schema.sql`: contas, usuários e regras do servidor
- `supabase/loja.sql`: produtos, pedidos e a função que calcula o total no servidor
- `js/loja.js`: vitrine e carrinho (no navegador)
- `carrinho.html`: carrinho e finalização do pedido
- `vercel.json`: cabeçalhos de segurança (CSP, HSTS, anti-iframe)

## 1. Supabase

1. Crie um projeto em supabase.com.
2. **SQL Editor**: rode `supabase/schema.sql` e depois `supabase/loja.sql`.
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
- Peças e preços: **Table Editor > produtos**. Preço em centavos (ex.: 8990 = R$ 89,90). Produto com preço vazio aparece como "Preço a definir" e não pode ser comprado. Fotos: `img/produtos/`, com o caminho na coluna `imagem`.
- Textos: edite `index.html`.
- Domínio próprio: Vercel > Settings > Domains.

## Pagamento

O pedido é criado com status `aguardando_pagamento`. O site ainda não cobra: falta escolher como receber (Pix, Mercado Pago, Stripe ou outro). Quando decidir, o pagamento entra depois da função `criar_pedido`.

## Segurança (resumo)

- Senha: 8 a 72 caracteres, com maiúscula, minúscula, número e símbolo.
- Usuário: 3 a 30 caracteres (letras, números, `.` e `_`), sem nomes reservados, escolhido uma vez só.
- Banco: RLS ligado; ninguém escreve direto nas tabelas; `escolher_username` limita 10 tentativas por hora.
- Pedido: o preço vem do banco, não do navegador. `criar_pedido` confere produto ativo, preço, estoque e quantidade (1 a 50), e limita 20 pedidos por hora.
- Mensagens de erro genéricas, para não revelar se um email já tem conta.
- Cabeçalhos: CSP, HSTS, `X-Frame-Options: DENY`.
