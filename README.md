# nassauTickets

Sistema web de controle de atendimento para um Laboratório de Análises Clínicas.

## Objetivo

Emitir, organizar, chamar e finalizar senhas de atendimento, com painel público, controle de prioridade, auditoria e relatórios.

## Tecnologias

- Frontend: React 19 + Vite
- Backend: Node.js 22 + Express
- Persistência inicial: memória, preparada para MySQL 8.0
- API REST e Web Speech API para áudio das chamadas

## Arquitetura

O cliente utiliza o totem para emitir uma senha e o painel para acompanhar as últimas chamadas. O atendente acessa a área protegida para chamar, chamar novamente, iniciar e finalizar atendimentos. O backend centraliza a fila, aplica a regra `[SP] -> [SE|SG] -> [SP] -> [SE|SG]` e registra auditoria.

## Membros

> O grupo contém 8 integrantes mediante autorização do professor, embora o enunciado recomende no máximo 6.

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

Os usuários GitHub dos integrantes ainda precisam ser informados para o convite ao repositório.

## Execução

### Backend

```bash
cd backend
npm install
npm run dev
```

API em `http://localhost:3333`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Interface em `http://localhost:5173`.

Login demonstrativo: `admin` / `nassau2026`.

## Branches

- `dev`: desenvolvimento e validação das funcionalidades.
- `main`: versão integrada para entrega.

O fluxo previsto é desenvolver na `dev`, revisar/testar e fazer merge para `main`.

## Regras principais

- Tipos: SP (prioritária), SE (retirada de exames) e SG (geral).
- Identificador: `YYMMDD-PPSQ`, com sequência diária por tipo.
- Duas chamadas sem comparecimento levam a `NÃO_COMPARECEU`.
- O painel mostra as cinco últimas senhas chamadas.
- Expediente: 07h às 17h.

## Documentação

- Requisitos: `docs/requirements/requisitos.md`
- Modelo de dados: `docs/mer/modelo-dados.md`
- UML: `docs/models/uml/estados.mmd`
- Mockups: `docs/mockups/telas.md`
