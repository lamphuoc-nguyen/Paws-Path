-- V33__create_paw_coins.sql
-- Paw Coins: an in-game currency earned only by playing (never bought with real money).

-- Current balance per player; the CHECK makes overspending impossible even under races.
CREATE TABLE IF NOT EXISTS user_wallets (
    user_id    UUID        NOT NULL,
    balance    INTEGER     NOT NULL DEFAULT 0,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT pk_user_wallets PRIMARY KEY (user_id),
    CONSTRAINT fk_user_wallets_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT ck_user_wallets_balance CHECK (balance >= 0)
);

-- Every coin earned (+) or spent (-). (user_id, reason, ref) is unique so a reward can only pay once.
CREATE TABLE IF NOT EXISTS user_coin_ledger (
    id         UUID         NOT NULL DEFAULT uuid_generate_v4(),
    user_id    UUID         NOT NULL,
    amount     INTEGER      NOT NULL,
    reason     VARCHAR(30)  NOT NULL,
    ref        VARCHAR(120) NOT NULL,
    created_at TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    CONSTRAINT pk_user_coin_ledger PRIMARY KEY (id),
    CONSTRAINT fk_user_coin_ledger_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT uq_user_coin_ledger UNIQUE (user_id, reason, ref),
    CONSTRAINT ck_user_coin_ledger_amount CHECK (amount <> 0)
);
CREATE INDEX IF NOT EXISTS idx_user_coin_ledger_user_time ON user_coin_ledger (user_id, created_at DESC);

-- Shop items a player owns: consumables keep a quantity, avatar frames are owned once (one equipped).
CREATE TABLE IF NOT EXISTS user_shop_items (
    user_id    UUID        NOT NULL,
    item_code  VARCHAR(40) NOT NULL,
    quantity   INTEGER     NOT NULL DEFAULT 0,
    equipped   BOOLEAN     NOT NULL DEFAULT FALSE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT pk_user_shop_items PRIMARY KEY (user_id, item_code),
    CONSTRAINT fk_user_shop_items_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT ck_user_shop_items_quantity CHECK (quantity >= 0)
);

COMMENT ON TABLE user_wallets     IS 'Paw Coins balance — chỉ kiếm được khi chơi, không mua bằng tiền thật';
COMMENT ON TABLE user_coin_ledger IS 'Lịch sử Paw Coins (+ kiếm được, - chi tiêu); (user_id, reason, ref) chống nhận thưởng 2 lần';
COMMENT ON TABLE user_shop_items  IS 'Vật phẩm cửa hàng: gợi ý (số lượng), khung avatar (sở hữu 1 lần, 1 khung đang dùng)';
