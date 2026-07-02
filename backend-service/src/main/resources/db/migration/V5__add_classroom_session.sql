-- V4__add_plans_and_subscriptions.sql

-- ── plans — catalog gói cước ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS plans (
                                     id                  UUID           PRIMARY KEY DEFAULT uuid_generate_v4(),
    code                VARCHAR(50)    NOT NULL,
    -- Mã định danh: FREE | PREMIUM_MONTHLY | PREMIUM_YEARLY | SCHOOL
    target_audience     VARCHAR(10)    NOT NULL,
    -- PERSONAL | SCHOOL
    name                VARCHAR(100)   NOT NULL,
    description         TEXT,
    price               DECIMAL(12,2)  NOT NULL DEFAULT 0,
    currency            VARCHAR(5)     NOT NULL DEFAULT 'VND',
    billing_cycle       VARCHAR(10)    NOT NULL DEFAULT 'MONTHLY',
    -- MONTHLY | YEARLY | ONCE | FREE

    -- ── Quotas ────────────────────────────────────────────────────────────────
    max_students        INT            NOT NULL DEFAULT 1,
    -- -1 = không giới hạn (gói SCHOOL)
    max_linked_students INT            NOT NULL DEFAULT 2,
    -- Số Student tối đa 1 Parent được theo dõi
    storage_limit_mb    INT            NOT NULL DEFAULT 100,

    -- ── Feature flags — schema cứng ───────────────────────────────────────────
    -- Keys bắt buộc: ai_report, export_excel, custom_branding,
    --                priority_support, api_access, class_workspace
    features            JSONB          NOT NULL DEFAULT '{}',

    is_active           BOOLEAN        NOT NULL DEFAULT TRUE,
    -- FALSE = ngừng bán mới, user cũ vẫn giữ nguyên (Grandfathering)
    created_at          TIMESTAMP      NOT NULL DEFAULT NOW()
    );

-- Seed data theo giá thực tế
INSERT INTO plans (code, target_audience, name, price, billing_cycle,
                   max_students, max_linked_students, storage_limit_mb, features)
VALUES
    ('FREE',            'PERSONAL', 'Miễn phí',       0,          'FREE',
     1, 2, 100,
     '{"ai_report":false,"export_excel":false,"custom_branding":false,"priority_support":false,"api_access":false,"class_workspace":false}'),

    ('PREMIUM_MONTHLY', 'PERSONAL', 'Premium Tháng',  149000,     'MONTHLY',
     1, 2, 500,
     '{"ai_report":true,"export_excel":true,"custom_branding":false,"priority_support":false,"api_access":false,"class_workspace":false}'),

    ('PREMIUM_YEARLY',  'PERSONAL', 'Premium Năm',    1490000,    'YEARLY',
     1, 2, 500,
     '{"ai_report":true,"export_excel":true,"custom_branding":false,"priority_support":false,"api_access":false,"class_workspace":false}'),

    ('SCHOOL',          'SCHOOL',   'School Pack',    50000000,   'YEARLY',
     -1, 0, 100000,
     '{"ai_report":true,"export_excel":true,"custom_branding":true,"priority_support":true,"api_access":true,"class_workspace":true}')
    ON CONFLICT DO NOTHING;

-- ── subscriptions — gói đang dùng ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS subscriptions (
                                             id                UUID          PRIMARY KEY DEFAULT uuid_generate_v4(),
    owner_id          UUID          NOT NULL,
    -- users.id (Student) hoặc schools.id (School)
    owner_type        VARCHAR(10)   NOT NULL,
    -- USER | SCHOOL
    plan_id           UUID          NOT NULL REFERENCES plans(id),
    price_at_purchase DECIMAL(12,2) NOT NULL DEFAULT 0,
    -- Snapshot giá lúc mua → Grandfathering

    status            VARCHAR(10)   NOT NULL DEFAULT 'ACTIVE',
    -- ACTIVE | EXPIRED | CANCELLED

    auto_renew        BOOLEAN       NOT NULL DEFAULT TRUE,
    retry_count       INT           NOT NULL DEFAULT 0,
    -- Số lần retry thanh toán thất bại (tối đa 3)
    last_retry_at     TIMESTAMP,

    cancelled_at      TIMESTAMP,
    -- NULL = chưa hủy. Khi hủy: status vẫn ACTIVE đến expired_at (dùng hết kỳ)

    started_at        TIMESTAMP     NOT NULL DEFAULT NOW(),
    expired_at        TIMESTAMP,
    -- NULL = FREE plan không hết hạn

    created_at        TIMESTAMP     NOT NULL DEFAULT NOW()
    );

-- Mỗi owner chỉ có 1 subscription ACTIVE
CREATE UNIQUE INDEX IF NOT EXISTS uq_subscription_active
    ON subscriptions (owner_id, owner_type)
    WHERE status = 'ACTIVE';

CREATE INDEX IF NOT EXISTS idx_sub_owner    ON subscriptions (owner_id, owner_type);
CREATE INDEX IF NOT EXISTS idx_sub_plan     ON subscriptions (plan_id);
CREATE INDEX IF NOT EXISTS idx_sub_expires  ON subscriptions (expired_at) WHERE status = 'ACTIVE';

-- ── subscription_history — audit trail ───────────────────────────────────────
CREATE TABLE IF NOT EXISTS subscription_history (
                                                    id              BIGSERIAL    PRIMARY KEY,
                                                    subscription_id UUID         NOT NULL REFERENCES subscriptions(id),
    plan_id         UUID         NOT NULL REFERENCES plans(id),
    action          VARCHAR(20)  NOT NULL,
    -- CREATED | UPGRADED | DOWNGRADED | RENEWED | CANCELLED | EXPIRED
    price_paid      DECIMAL(12,2) NOT NULL DEFAULT 0,
    note            TEXT,
    created_at      TIMESTAMP    NOT NULL DEFAULT NOW()
    );

-- ── payment_transactions — lịch sử thanh toán ────────────────────────────────
CREATE TABLE IF NOT EXISTS payment_transactions (
                                                    id                      UUID         PRIMARY KEY DEFAULT uuid_generate_v4(),
    subscription_id         UUID         NOT NULL REFERENCES subscriptions(id),
    owner_id                UUID         NOT NULL,
    -- Denormalize để query nhanh
    amount                  DECIMAL(12,2) NOT NULL,
    currency                VARCHAR(5)   NOT NULL DEFAULT 'VND',
    payment_method          VARCHAR(20),
    -- VNPAY | MOMO | STRIPE | BANK_TRANSFER | FREE
    status                  VARCHAR(20)  NOT NULL DEFAULT 'PENDING',
    -- PENDING | SUCCESS | FAILED | REFUNDED
    gateway_transaction_id  VARCHAR(255),
    -- Mã giao dịch từ payment gateway để đối soát
    gateway_response        JSONB,
    -- Raw response từ gateway (debug/audit)
    paid_at                 TIMESTAMP,
    created_at              TIMESTAMP    NOT NULL DEFAULT NOW()
    );

CREATE INDEX IF NOT EXISTS idx_pt_subscription ON payment_transactions (subscription_id);
CREATE INDEX IF NOT EXISTS idx_pt_owner        ON payment_transactions (owner_id);
CREATE INDEX IF NOT EXISTS idx_pt_status       ON payment_transactions (status);