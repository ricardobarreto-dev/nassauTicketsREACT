# Plano do nassauTickets

## Implementação
O sistema será mantido como uma aplicação React + API REST Node/Express. O backend concentra a máquina de estados, a fila de prioridade, autenticação demonstrativa, auditoria, relatórios e persistência local em JSON para que os dados sobrevivam ao reinício durante a avaliação. A API usa tokens de sessão em memória e restringe operações do atendente/gestor ao usuário autenticado.

A fila segue a rotação `[SP] -> [SE|SG] -> [SP] -> [SE|SG]`, escolhendo SE antes de SG quando ambas estão aguardando. A segunda chamada finaliza a senha como `NAO_COMPARECEU` somente quando o atendente confirma a ausência. O backend valida expediente de 07:00 a 17:00, fecha as filas fora do horário e expõe relatórios filtrados por período.

## Estrutura
- `backend/src/server.js`: API, persistência JSON, autenticação, estados, fila, auditoria e relatórios.
- `frontend/src/main.jsx`: telas do totem, painel, login, operação e gestão.
- `frontend/src/styles.css`: identidade visual, estados, responsividade e acessibilidade.
- `docs/`: requisitos, modelo de dados, UML, mockups e decisões de segurança/LGPD.
- `public/manus-routes.json`: rotas navegáveis do frontend.

## Design
### Estilos considerados
- Clínica editorial e acolhedora — 0,06
- Painel operacional de alto contraste — 0,07
- Minimalismo tecnológico frio — 0,04

### Escolha: clínica editorial e acolhedora
**Movimento:** editorial contemporâneo de saúde, com espaço em branco, verde profundo e amarelo-lima como assinatura.

**Princípios:** clareza antes de densidade; status sempre visível; ações críticas com confirmação visual; operação confortável em telas de guichê.

**Filosofia de cor:** verde profundo comunica confiança e cuidado; fundo mineral reduz fadiga; amarelo-lima identifica ação e prioridade sem parecer alerta de erro.

**Layout:** cabeçalho fixo de contexto e conteúdo em painéis assimétricos, com o número chamado tratado como o foco visual da tela.

**Assinaturas:** wordmark `nassauTickets`, cartões de senha com códigos monoespaçados e pílulas de status.

**Interação:** toda ação informa o resultado em uma faixa de status; botões ficam desabilitados enquanto a API responde; erros oferecem tentativa novamente.

**Animação:** transições curtas de 180ms, sem movimento essencial para compreensão; foco de teclado sempre preservado.

**Tipografia:** Manrope para leitura e DM Mono para senhas, horários e métricas.

**Essência:** atendimento organizado, humano e verificável para laboratórios clínicos. Personalidade: confiável, direta e acolhedora.

**Voz:** “Escolha o atendimento. O painel avisa quando for sua vez.” / “Senha chamada. Dirija-se ao guichê indicado.”

**Wordmark:** `nassau` em peso forte com `Tickets` em amarelo-lima, reforçado pelo uso de códigos monoespaçados nos identificadores.

**Cor proprietária:** `#D3EF68`, usada para ações primárias e a senha ativa.
