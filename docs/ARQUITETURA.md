# Arquitetura · `ipanema-rio`

[Voltar ao índice](../README.md)

## Visão geral

```mermaid
flowchart LR
    U["Visitante / Cliente"] --> CF["Cloudflare Tunnel / HTTPS"]
    CF --> NX["Nginx · ipanema_web_prod"]
    NX --> SPA["SPA React (Vite)"]
    SPA -->|"/api/public/* e /api/client-*"| API["Vórtice API (dev-imc)"]
    SPA -->|"SSE · /api/public/events"| API
    SPA -->|"Imagens .webp"| R2["Cloudflare R2 (media.ipanemamensclub.rio)"]
```

O `ipanema-rio` não possui banco próprio: toda a persistência, validação de regras de negócio, CMS, autenticação e emissão de cupons é servida pela API do Vórtice (`dev-imc`).

## Estrutura do projeto (`web/src`)

| Diretório | Responsabilidade |
| --- | --- |
| `scenes/hero` | Abertura cinematográfica e slides gerenciados pelo CMS. |
| `scenes/spaces` | Tour virtual dos espaços (`Saunas & Piscina`, `Lounge & Bar`) e `DrinkMenuPanel` (carta de drinks clicável com modal detalhado de ingredientes e alerta de alergia). |
| `scenes/pricing` | Tabela dinâmica de tarifas sincronizada com as regras de horário e feriados do Vórtice. |
| `scenes/vouchers` | Área de resgate de convites nominais para os próximos 7 dias (`VoucherClaimScene`). |
| `scenes/news` | Listagem paginada e leitura de publicações/artigos em blocos do blog. |
| `scenes/location` | Mapa, endereço, horários e indicadores de lotação ao vivo. |
| `scenes/contact` | Contato Geral e Trabalhe Conosco (envio de currículo PDF validado). |
| `scenes/auth` | Login (clientes e colaboradores do Vórtice) e cadastro de novos membros (+18, CPF ou estrangeiro, checagem ao vivo de `@username`). |
| `scenes/account` | Minha Conta: `AccountProfileTab` (foto 1:1 com recorte, e-mail, WhatsApp, senha), `AccountCriticalTab` (dados protegidos e encerramento de conta) e `AccountVouchersTab` (cupons resgatados + benefícios automáticos do perfil). |
| `store/` | Estado global leve com Zustand (`useAuthStore` para sessão JWT/perfil e `useUiStore` para navegação entre cenas/modais). |
| `services/` | Camada HTTP Axios (`apiClient`, `authService`, `accountService`, `siteService`). |
| `hooks/` | Consultas e mutações TanStack Query (`useSiteQueries`, `useSiteMutations`), relógio no fuso do Rio (`useRioClock`) e listener SSE. |
| `i18n/` | Dicionários e utilitário `pickLocalized` com fallback seguro `pt → en → es`. |
| `utils/` | Schemas Zod (`authValidation`), máscaras de CPF/telefone internacional, validador de avatar e cálculo de datas em `America/Sao_Paulo`. |

## Regras de interface e experiência

* **Paleta e tipografia:** identidade editorial em verde-esmeralda profundo, alabastro e dourado, com foco em leitura rápida no mobile e desktop.
* **Carta de drinks sem preços:** todos os cards são clicáveis (`DrinkMenuPanel`) e abrem um modal com foto ampliada, categoria (`Autoral` / `Clássico`), lista de ingredientes vinculada ao Cardápio do Vórtice, notas e alerta de alergia.
* **Atualizações em tempo real:** o cliente escuta `/api/public/events` (SSE) para invalidar automaticamente `site-data` e `occupancy` no TanStack Query quando o Marketing ou a recepção publicam mudanças no Vórtice.