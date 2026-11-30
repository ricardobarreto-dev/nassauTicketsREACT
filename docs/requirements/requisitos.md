# Requisitos do nassauTickets

## Funcionais

- RF01: emitir SP, SE ou SG anonimamente pelo totem.
- RF02: gerar `YYMMDD-PPSQ` e reiniciar sequência diariamente.
- RF03: aplicar SP → SE/SG → SP → SE/SG, usando SG quando SE estiver vazia.
- RF04: autenticar atendente e gestor.
- RF05: chamar, chamar novamente, iniciar e finalizar.
- RF06: registrar `NAO_COMPARECEU` depois de duas chamadas.
- RF07: exibir as cinco últimas chamadas sem antecipar a próxima.
- RF08: áudio com prioridade, senha, guichê e “Última chamada”.
- RF09: relatórios diário e mensal com totais, tipos, detalhes, tempo médio e auditoria.
- RF10: descartar senhas pendentes depois do expediente.

## Não funcionais

- RNF01: frontend React e API REST.
- RNF02: rotas de operação e relatórios exigem token e papel adequado.
- RNF03: dados pessoais minimizados; o cliente não informa identidade, em atenção à LGPD.
- RNF04: erros da API aparecem em mensagens compreensíveis e podem ser tentados novamente.
- RNF05: contraste, foco visível, textos claros, teclado e responsividade.
- RNF06: auditoria registra atendente, usuário, guichê, senha, ação e timestamp.
- RNF07: `/api/health` informa disponibilidade e o painel continua público.

## Regras de negócio

O expediente é 07:00–17:00. A senha passa por `AGUARDANDO`, `CHAMADA`, `CHAMADA_NOVAMENTE`, `EM_ATENDIMENTO` e `ATENDIDA`; também pode seguir para `NAO_COMPARECEU` ou `DESCARTADA_FECHAMENTO`. A senha recebe no máximo duas chamadas antes da ausência. A persistência local usa JSON; uma versão de produção deve usar MySQL com transação e `SELECT ... FOR UPDATE`.

## Segurança, LGPD e disponibilidade

O login cria token de sessão e as rotas verificam autenticação e papel. O sistema registra somente dados operacionais necessários, não documentos pessoais. Falhas são exibidas no frontend e o painel atualiza periodicamente, informando expediente fechado.
