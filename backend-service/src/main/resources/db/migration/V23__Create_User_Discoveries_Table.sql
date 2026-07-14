CREATE TABLE IF NOT EXISTS user_discoveries (
    id UUID NOT NULL DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL,
    province_id VARCHAR(50) NOT NULL,
    interactable_id VARCHAR(100) NOT NULL,
    discovered_at TIMESTAMP NOT NULL DEFAULT NOW(),

    CONSTRAINT pk_user_discoveries PRIMARY KEY (id),
    CONSTRAINT fk_user_discoveries_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT uq_user_discoveries UNIQUE (user_id, province_id, interactable_id)
);

CREATE INDEX IF NOT EXISTS idx_user_discoveries_user_id ON user_discoveries(user_id);
CREATE INDEX IF NOT EXISTS idx_user_discoveries_province_id ON user_discoveries(province_id);
