-- One line per purchase order. All amounts are whole USD.
-- Aggregate any split deliveries before joining to avoid multiplying amounts.
CREATE VIEW reconciliation AS
SELECT o.*, t.Queue AS queue, t.Priority AS priority,
       ordered * unit_usd AS committed_usd,
       received * unit_usd AS recorded_usd,
       billed * unit_usd AS invoice_usd,
       MAX(0, billed - MIN(ordered, received)) * unit_usd AS unsupported_usd,
       CASE WHEN billed > ordered THEN 'Purchasing'
            WHEN billed > received THEN 'Receiving'
            ELSE 'Matched' END AS next_review
FROM orders o LEFT JOIN tickets t ON t.TicketID = o.ticket_id;
