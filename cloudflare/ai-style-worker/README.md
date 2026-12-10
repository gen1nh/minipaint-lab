# Worker gratuito de IA (Cloudflare Workers AI)

Este Worker permite gerar variações *foto -> estilo* (`@cf/black-forest-labs/flux-2-klein-9b` com fallback para `flux-2-klein-4b`) usando o plano gratuito da Cloudflare (**10.000 Neurons/dia**, renovados diariamente, sem cobrança por padrão).

## Como publicar (3 passos)

1. Crie uma conta gratuita em https://dash.cloudflare.com e instale a CLI:
   ```bash
   npm install -g wrangler
   wrangler login
   ```
2. Dentro desta pasta (`cloudflare/ai-style-worker`), publique o Worker:
   ```bash
   wrangler deploy
   ```
3. Copie a URL exibida no terminal (ex.: `https://pincel-guia-ai-style.<seu-subdominio>.workers.dev`) e configure na Vercel (ou em `.env.local`):
   ```env
   VITE_AI_WORKER_URL=https://pincel-guia-ai-style.<seu-subdominio>.workers.dev
   ```
   Ou informe a URL diretamente no painel **Prompt pronto e IA gratuita (Cloudflare)** na página **Estilos com IA** do site.
