# Integração com a API do Vórtice

[Voltar ao índice](../README.md)

Todas as requisições partem de `VITE_API_URL` (em produção `/api`, roteado para a API do Vórtice).

## Endpoints públicos (`/api/public`)

| Endpoint | Uso no site |
| --- | --- |
| `GET /api/public/site-data` | Carrega mídia/backdrops, textos legais, slides do Hero, tabela de preços (`pricing`), espaços e drinks (`spaces`, com `catalogData` contendo `ingredients`, `description` e `allergyAlert` quando vinculados ao Cardápio), redes sociais, localização e campanhas de cupons (`activeCoupons`). |
| `GET /api/public/occupancy` | Retorna contagem e regra de exibição da lotação ao vivo. |
| `GET /api/public/events` | Stream SSE que dispara revalidação automática de `site-data` e `occupancy`. |
| `GET /api/public/posts` | Lista artigos publicados por categoria (`eventos`, `novidades`, `guia`) e página. |
| `GET /api/public/posts/:slug` | Detalhe do artigo com blocos estruturados e CTA opcional para campanha de cupom. |
| `POST /api/public/contact` | Envia mensagem para o módulo **Contato Geral** do Marketing e retorna protocolo `CNT-...`. |
| `POST /api/public/careers` | Envia candidatura com currículo PDF (`multipart/form-data`, máx. 5 MB) para **Equipe → Recrutamento** e retorna protocolo `CAR-...`. |

## Autenticação e Login Unificado (`/api/client-auth`)

O token JWT retornado é persistido pelo `useAuthStore` e enviado via `Authorization: Bearer <token>`.

| Endpoint | Comportamento |
| --- | --- |
| `GET /api/client-auth/check-username?username=...` | Valida formato e disponibilidade global do `@username` nas tabelas `ClientAccount` e `User` (Vórtice). |
| `POST /api/client-auth/register` | Cadastra novo cliente (+18, CPF brasileiro válido ou flag estrangeiro). Retorna `409` (`USERNAME_TAKEN`, `EMAIL_TAKEN`, `CPF_TAKEN`) em caso de conflito. |
| `POST /api/client-auth/login` | Aceita e-mail ou `@username` e senha. Consulta tanto `User` (equipe ativa do Vórtice) quanto `ClientAccount`, permitindo que membros da equipe acessem o portal com a mesma senha. |
| `GET /api/client-auth/me` | Valida o token atual e restaura os dados do usuário. |

## Conta, Perfil e Carteira de Cupons (`/api/client-account` e `/api/client`)

| Endpoint | Comportamento |
| --- | --- |
| `PATCH /api/client-account/profile` | Atualiza e-mail e telefone/WhatsApp (DDI + número). |
| `POST /api/client-account/avatar` | Envia recorte 1:1 (`JPG`/`PNG`/`WebP`, até 2 MB), otimizado em `.webp` (`256×256`) no servidor. |
| `DELETE /api/client-account/avatar` | Remove a foto de perfil. |
| `PATCH /api/client-account/password` | Altera a senha e devolve novo token (sincronizando também com o Vórtice caso o `@username` pertença à equipe). |
| `DELETE /api/client-account` | Exige senha atual, arquiva o registro para auditoria e libera as credenciais. |
| `GET /api/client-account/vouchers` | Retorna `{ vouchers, items, autoBenefits }`: cupons nominais vigentes (hoje em diante) e benefícios automáticos elegíveis ao perfil (Aniversariante, Faixa Etária, Período de Cadastro) com status `availableToday`, dias/horários e regras expansíveis. |
| `POST /api/client/vouchers/claim` | Emite cupom nominal único para uma campanha pública em uma data dentro dos próximos 7 dias. |