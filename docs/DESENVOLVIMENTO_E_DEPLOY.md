# Desenvolvimento e deploy · `ipanema-rio`

[Voltar ao índice](../README.md)

## Pré-requisitos

* Node.js 20+ e npm (para desenvolvimento local).
* Docker e Docker Compose (para produção).
* API do Vórtice (`dev-imc`) em execução e acessível.

## Variáveis de ambiente

Baseadas em `.env.prod.example`:

| Variável | Exemplo | Uso |
| --- | --- | --- |
| `VITE_API_URL` | `/api` (prod) ou `http://localhost:3000/api` (dev) | Prefixo das chamadas para a API do Vórtice. |
| `VITE_MEDIA_URL` | `https://media.ipanemamensclub.rio` | Base pública de mídias no Cloudflare R2. |
| `VORTICE_NETWORK_NAME` | `dev-imc_vortice_net` | Rede Docker externa compartilhada com a stack do Vórtice. |

## Desenvolvimento local

```powershell
cd web
npm install
npm run dev
```

Para validar build e lint antes de publicar:

```powershell
npm run lint
npm run build
```

## Publicação e atualização em produção

O container `ipanema_web_prod` é construído a partir de `web/Dockerfile` e anexado à rede externa `dev-imc_vortice_net`.

1. **No PC local (PowerShell):**

   ```powershell
   git add .
   git commit -m "feat: descricao da alteracao"
   git push origin main
   ```

2. **No servidor (SSH):**

   ```bash
   cd /opt/ipanema-rio
   git pull origin main
   docker compose up -d --build
   ```

3. **Verificação rápida pós-deploy:**

   ```bash
   docker ps --filter "name=ipanema_web_prod"
   docker logs --tail=30 ipanema_web_prod
   ```

## Checklist de homologação

* \[ \] Abertura do site sem erros no console e troca de idioma (`PT`, `EN`, `ES`) funcional.
* \[ \] Carta de drinks: cards abrem modal com foto, ingredientes do Cardápio e alerta de alergia.
* \[ \] Cadastro bloqueia `@username` já usado no Vórtice ou por outro cliente.
* \[ \] Login funciona tanto para clientes quanto para colaboradores ativos do Vórtice com a mesma senha.
* \[ \] Aba **Meus Cupons** lista convites resgatados e seção **Benefícios automáticos do seu perfil**.
* \[ \] Aba **Perfil & Senha** no mobile exibe *Alterar senha* e *Sair da Conta* alinhados na mesma linha; aba **Dados & Conta** mantém exclusão recolhida até o clique.