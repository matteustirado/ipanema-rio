# Ipanema Men’s Club · Portal Institucional (`ipanema-rio`)

Aplicação web institucional e área de membros (Nível 0) do Ipanema Men’s Club no Rio de Janeiro, integrada em tempo real à API do **Vórtice** (`dev-imc`). Oferece apresentação imersiva dos ambientes, carta interativa de drinks conectada ao Cardápio, tabela dinâmica de preços, lotação ao vivo, novidades/blog, emissão de cupons nominais, visualização de benefícios automáticos do perfil, formulário de contato e Trabalhe Conosco (PDF).

## Guias

| Se você precisa… | Leia |
| --- | --- |
| Entender a organização de cenas, estado, i18n e comunicação com o Vórtice | [Arquitetura](docs/ARQUITETURA.md) |
| Consultar os endpoints consumidos, autenticação unificada e contratos de dados | [Integração com a API](docs/INTEGRACAO_API.md) |
| Rodar localmente, configurar `.env`, publicar via Docker e homologar | [Desenvolvimento e deploy](docs/DESENVOLVIMENTO_E_DEPLOY.md) |

## Stack principal

* **Frontend:** React 18, Vite 5, Tailwind CSS 4, Framer Motion, React Hook Form + Zod, Zustand e TanStack Query.
* **Idiomas e fuso:** suporte completo a Português (`pt`), Inglês (`en`) e Espanhol (`es`), com relógio e validade de cupons sincronizados no fuso `America/Sao_Paulo`.
* **Entrega:** container Nginx (`ipanema_web_prod`) conectado à rede externa Docker do Vórtice (`dev-imc_vortice_net`), com mídias otimizadas em `.webp` servidas via Cloudflare R2 (`media.ipanemamensclub.rio`).