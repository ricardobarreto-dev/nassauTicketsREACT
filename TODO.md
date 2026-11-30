# Entrega do nassauTickets

## Autenticação e perfis
- [x] O atendente possui login na interface; a sessão protege operação e gestão.
- [x] O perfil gestor acessa relatórios, auditoria e exportação dos dados.
- [x] O cliente permanece anônimo no totem.

## Atendimento
- [x] Emitir SP, SE e SG com numeração diária `YYMMDD-PPSQ`.
- [x] Aplicar a rotação SP → SE/SG → SP → SE/SG, usando SG quando SE estiver vazia.
- [x] Permitir chamar, chamar novamente, iniciar e finalizar.
- [x] Após duas chamadas, permitir registrar `NÃO_COMPARECEU`.
- [x] Exibir as cinco últimas chamadas e reproduzir áudio.
- [x] Validar expediente de 07:00 a 17:00 e descartar pendências no fechamento.

## Relatórios e auditoria
- [x] Relatórios filtrados por período diário ou mensal.
- [x] Totais gerais e por tipo, tempo médio e detalhamento.
- [x] Auditoria com atendente, guichê e timestamps de cada etapa.

## Organização
- [x] Frontend React executável em `frontend/`.
- [x] Backend Node/Express executável em `backend/`.
- [x] README, licença MIT, `.gitignore`, branches `dev` e `main`.
- [x] Documentação de requisitos, dados, UML, mockups, segurança, LGPD e acessibilidade.
- [x] Rota manifest para o preview da aplicação.
