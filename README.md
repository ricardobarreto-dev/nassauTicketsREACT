# nassauTickets

Sistema web de controle de atendimento para um Laboratório de Análises Clínicas. Permite emissão anônima de senhas, fila com prioridade, painel público, operação autenticada de guichê, áudio, auditoria e relatórios diário/mensal.

## Objetivo

Organizar o atendimento com os agentes sistema (AS), atendente (AA) e cliente (AC). Os tipos são SP (prioritária), SE (retirada de exames) e SG (geral). A fila usa `SP → SE/SG → SP → SE/SG`, usando SG quando SE estiver vazia.

## Tecnologias e arquitetura

Frontend em React 19, Vite e Web Speech API. Backend em Node.js 22, Express e CORS. Os dados são persistidos em `backend/data.json` durante a avaliação local, para sobreviver ao reinício sem exigir MySQL. Em produção, a persistência deve ser substituída por MySQL com transação e bloqueio da seleção da fila.

Totem e Painel são públicos; Atendimento e Gestão exigem login. Credencial demonstrativa: `admin` / `nassau2026`, perfil `GESTOR`.

## Execução

Terminal 1:

```bash
cd backend
npm install
npm run dev
```

Terminal 2:

```bash
cd frontend
npm install
npm run dev
```

API: `http://localhost:3333`. Interface: `http://localhost:5173`.

O expediente é validado entre 07:00 e 17:00. Senhas pendentes no fechamento são marcadas como `DESCARTADA_FECHAMENTO`.

## Endpoints principais

- `GET /api/health`: disponibilidade.
- `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`: sessão e perfil.
- `POST /api/tickets`: emissão anônima.
- `GET /api/panel`: painel e últimas cinco chamadas.
- `POST /api/attendant/next`: próxima senha.
- `POST /api/attendant/:id/retry`: segunda chamada e áudio de “Última chamada”.
- `POST /api/attendant/:id/absent`: não comparecimento.
- `POST /api/attendant/:id/start` e `/finish`: ciclo do atendimento.
- `GET /api/reports/daily`, `/monthly` e `/audit`: relatórios de gestor.

## Regras implementadas

A senha segue `YYMMDD-PPSQ`, com sequência diária por tipo. Os estados são `AGUARDANDO`, `CHAMADA`, `CHAMADA_NOVAMENTE`, `EM_ATENDIMENTO`, `ATENDIDA`, `NAO_COMPARECEU` e `DESCARTADA_FECHAMENTO`. O painel mostra somente a chamada atual e as cinco últimas. A auditoria registra atendente, usuário, guichê, senha, ação e horário.

O cliente não fornece nome ou documento, em atenção à LGPD. A interface possui foco visível, mensagens de erro, layout responsivo e ações desabilitadas enquanto a API responde.

## Membros

> A atividade recomenda no máximo seis integrantes. Confirme a autorização do professor para a lista abaixo antes da entrega.

| Nome | Matrícula | Papel |
|---|---:|---|
| Brenda Naiane Feliciano da Silva | 01893266 | Scrum Master |
| João Cirilo Albuquerque | 01889977 | Documentador |
| Thiago Arthur da Silva Brito | 01901179 | Desenvolvedor |
| Cauã Henrique Queiroz de Melo | 01900979 | Desenvolvedor |
| Raphael Pacheco Serafim Júnior | 01887686 | Testador |
| Flávia Regina de Souza Felix Carvalho | 01907571 | Documentador |
| Ricardo Henrique Souza Barreto | 01890680 | Desenvolvedor |
| Rony Gabriel Santos Albuquerque da Silva | 01932257 | Testador |

## Branches e documentação

A branch `dev` é usada para desenvolvimento e `main` recebe o merge de integração. Antes da entrega pelo Teams, confira visibilidade pública, integrantes no GitHub, licença MIT e histórico de commits.

- `docs/requirements/requisitos.md`: requisitos, segurança, LGPD e acessibilidade.
- `docs/mer/modelo-dados.md`: entidades, estados e persistência.
- `docs/mockups/telas.md`: telas e fluxos.
- `docs/models/uml/estados.mmd`: máquina de estados.
- `plan.md`: decisões técnicas e de design.
- `TODO.md`: critérios realizados.
