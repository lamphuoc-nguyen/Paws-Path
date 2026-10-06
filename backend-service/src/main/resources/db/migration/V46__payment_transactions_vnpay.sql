-- V46__payment_transactions_vnpay.sql
-- VNPay checkout. A payment starts PENDING before any subscription exists, so subscription_id
-- becomes nullable; the subscription is created (and linked) only when VNPay confirms the payment.
-- txn_ref is our order id sent to VNPay as vnp_TxnRef; VNPay echoes it back on IPN/return.

ALTER TABLE payment_transactions ALTER COLUMN subscription_id DROP NOT NULL;

ALTER TABLE payment_transactions
    ADD COLUMN IF NOT EXISTS txn_ref    VARCHAR(64),
    ADD COLUMN IF NOT EXISTS owner_type VARCHAR(10),
    ADD COLUMN IF NOT EXISTS plan_id    UUID REFERENCES plans (id),
    ADD COLUMN IF NOT EXISTS payer_id   UUID REFERENCES users (id),
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP NOT NULL DEFAULT NOW();

CREATE UNIQUE INDEX IF NOT EXISTS uq_pt_txn_ref ON payment_transactions (txn_ref);

COMMENT ON COLUMN payment_transactions.txn_ref    IS 'Mã đơn gửi sang VNPay (vnp_TxnRef), duy nhất';
COMMENT ON COLUMN payment_transactions.owner_type IS 'USER (học sinh) | SCHOOL — chủ sở hữu gói sau khi thanh toán';
COMMENT ON COLUMN payment_transactions.plan_id    IS 'Gói được mua';
COMMENT ON COLUMN payment_transactions.payer_id   IS 'Người bấm thanh toán (phụ huynh hoặc school admin)';
