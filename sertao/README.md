# SERTÃO — Loja Virtual & Experiência Digital

Aplicação e-commerce completa construída com **Next.js (App Router + TypeScript)**, **Tailwind CSS**, **GSAP + ScrollTrigger**, **Lenis**, e banco de dados **SQLite (`node:sqlite`)** pronto para produção.

## Funcionalidades Implementadas

- **Experiência Visual Inicial**: Apresentação editorial em tela cheia (*"Tudo para construir, reformar e transformar."*) com parallax via GSAP ScrollTrigger, Lenis e respeito a `prefers-reduced-motion`.
- **Universo Sertão**: Seção *"Construir. Reformar. Transformar."* apresentando ambientes residenciais, construções, iluminação, materiais hidráulicos, ferramentas e produtos para casa.
- **Catálogo Completo (10 Categorias)**: Busca por nome/marca/SKU, filtros por categoria, faixa de preço, marca, disponibilidade e ofertas, além de ordenação por menor preço, maior preço, mais vendidos e novidades.
- **Ofertas & Mais Procurados**: Seção especial *"Ofertas que fazem a diferença"* com cálculo automático de desconto (% OFF).
- **Carrinho & Checkout Real**: Carrinho persistente, barra de frete grátis, checkout com entrega ou retirada em loja, reserva atômica de estoque e registro de pedidos no banco de dados.
- **WhatsApp Configurável**: Botão flutuante com ações rápidas e número editável pelo painel administrativo.
- **Painel Administrativo Protegido (`/admin`)**: Autenticação com cookies `HttpOnly` assinados (HMAC-SHA256) e senhas com `scrypt`, permitindo cadastrar/editar/excluir produtos, enviar fotografias, gerenciar categorias, gerenciar ofertas, atualizar estoque, acompanhar pedidos e editar dados institucionais.

## Acesso Inicial ao Painel Administrativo

- URL: `/admin` (ou `/admin/login`)
- Credenciais padrão iniciais (quando variáveis de ambiente não são sobrescritas):
  - **E-mail:** `admin@sertao.com.br`
  - **Senha:** `Sertao@2026`

> Em produção, configure `ADMIN_SESSION_SECRET`, `ADMIN_INITIAL_EMAIL` e `ADMIN_INITIAL_PASSWORD` antes da primeira inicialização.

## Configuração de Pagamento

Os pagamentos **não são simulados**. Sem credenciais externas configuradas, o pedido é salvo normalmente no banco com status `awaiting_configuration`. Para ativar cobranças reais, configure no `.env.local`:

- `PAYMENT_PROVIDER=mercadopago` e `MERCADOPAGO_ACCESS_TOKEN=...`
- ou `PAYMENT_PROVIDER=stripe` e `STRIPE_SECRET_KEY=...`
- ou `PAYMENT_PROVIDER=pagarme` e `PAGARME_API_KEY=...`

## Executando localmente

```bash
npm install
npm run dev
```
