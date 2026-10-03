# Requisitos do nassauTickets

## Requisitos funcionais

- RF01: emitir senha SP, SE ou SG anonimamente pelo totem.
- RF02: gerar senha no padrão YYMMDD-PPSQ e reiniciar sequência diariamente.
- RF03: aplicar a fila `[SP] -> [SE|SG] -> [SP] -> [SE|SG]`.
- RF04: autenticar o atendente e gestor.
- RF05: chamar, chamar novamente, iniciar e finalizar atendimento.
- RF06: marcar como `NÃO_COMPARECEU` após duas chamadas sem atendimento.
- RF07: exibir as cinco últimas chamadas no painel.
- RF08: emitir áudio com prioridade, senha, guichê e aviso de última chamada.
- RF09: produzir relatórios diário e mensal, incluindo detalhes e auditoria.

## Requisitos não funcionais

- RNF01: frontend em React e API REST no backend.
- RNF02: endpoints de chamada devem selecionar a senha de modo atômico em produção, usando transação MySQL/`SELECT ... FOR UPDATE`.
- RNF03: dados pessoais devem ser minimizados; o cliente não informa identidade no totem, em conformidade com LGPD.
- RNF04: erros da API devem aparecer no frontend com opção de tentar novamente.
- RNF05: interface deve oferecer contraste, foco visível, textos claros e navegação por teclado.
- RNF06: auditoria deve registrar atendente, guichê, senha e horários de cada etapa.
