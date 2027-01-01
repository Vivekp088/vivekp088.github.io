SELECT queue, count(*) AS tickets,
       round(avg(abs(actual - linear)), 3) AS linear_mae,
       round(avg(abs(actual - ridge)), 3) AS ridge_mae,
       round(avg((late - risk) * (late - risk)), 4) AS brier
FROM predictions
GROUP BY queue
ORDER BY ridge_mae DESC;
