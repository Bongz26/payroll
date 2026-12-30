-- Allow decimal annual leave balances (e.g. 1.25 days/month accrual)
ALTER TABLE leave_balances
    ALTER COLUMN annual_total TYPE DECIMAL(5, 2) USING annual_total::DECIMAL(5, 2),
    ALTER COLUMN annual_used TYPE DECIMAL(5, 2) USING annual_used::DECIMAL(5, 2);
