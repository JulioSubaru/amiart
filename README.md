# Amiart · site

Site estático (HTML/CSS/JS) com cadastro e login pelo Supabase, publicado na Vercel.

## Estrutura

- `index.html`: página inicial (história, peças, contato)
- `cadastro.html`: criar conta em 3 etapas (email + senha → usuário → pronto). Sem código de verificação por enquanto.
- `entrar.html`: login
- `js/config.js`: URL e chave **anon** do Supabase
- `js/seguranca.js`: regras de senha, usuário e mensagens de erro (mesmas do 4SHO)
- `supabase/schema.sql`: contas, usuários e regras do servidor
- `supabase/loja.sql`: catálogo de peças (produtos)
- `js/loja.js`: vitrine e carrinho (no navegador)
- `carrinho.html`: carrinho
- `encomendar.html`: monta a encomenda e abre o WhatsApp com a mensagem pronta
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

- `js/config.js`: troque `SEUNUMERO` pelo WhatsApp (DDI + DDD, só números, ex.: 5511999999999).
- Peças e preços: **Table Editor > produtos**. Preço em centavos (ex.: 8990 = R$ 89,90). Produto com preço vazio aparece como "Preço a definir" e não pode ser comprado. Fotos: `img/produtos/`, com o caminho na coluna `imagem`.
- Textos: edite `index.html`.
- Domínio próprio: Vercel > Settings > Domains.

## Vendas

A compra é por encomenda: a pessoa escolhe as peças no carrinho, preenche nome e observações, e o WhatsApp abre com o pedido pronto. Pagamento e entrega são combinados no WhatsApp. Não há pedidos salvos no banco.

## Segurança (resumo)

- Senha: 8 a 72 caracteres, com maiúscula, minúscula, número e símbolo.
- Usuário: 3 a 30 caracteres (letras, números, `.` e `_`), sem nomes reservados, escolhido uma vez só.
- Banco: RLS ligado; ninguém escreve direto nas tabelas; `escolher_username` limita 10 tentativas por hora.
- Peças e preços vêm do banco (leitura pública, só produtos ativos). Ninguém altera o catálogo pelo site.
- Mensagens de erro genéricas, para não revelar se um email já tem conta.
- Cabeçalhos: CSP, HSTS, `X-Frame-Options: DENY`.
