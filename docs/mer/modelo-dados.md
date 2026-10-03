# Modelo de dados

## Entidades

- **Ticket**: id, número, tipo, status, emissão, chamada, início, finalização, tentativas e guichê.
- **User**: id, nome, login, senha_hash e perfil.
- **AuditEvent**: id, ticket_id, user_id, guichê, ação e timestamp.

## Relacionamentos

`User 1:N AuditEvent` e `Ticket 1:N AuditEvent`.

Em uma implementação MySQL, a seleção da próxima senha deve ocorrer dentro de transação para evitar que dois atendentes recebam o mesmo ticket.
