# Modelo de dados

## Entidades

- **Ticket**: id, número, tipo, status, emissão, primeira chamada, segunda chamada, início, finalização, tentativas, guichê e atendente.
- **User**: nome, login e perfil. Nesta entrega o usuário gestor é demonstrativo.
- **AuditEvent**: id, ticket_id, usuário, atendente, guichê, ação e timestamp.
- **Counter**: data e sequência por tipo SP, SE e SG.

## Relacionamentos

`User 1:N AuditEvent` e `Ticket 1:N AuditEvent`. Cada ticket pode ter duas chamadas, um início e uma finalização.

## Persistência

A avaliação local usa `backend/data.json`, ignorado pelo Git. Em produção, as entidades devem ser tabelas MySQL e a seleção da fila deve ocorrer em transação com bloqueio de linha para evitar que dois atendentes recebam o mesmo ticket.
