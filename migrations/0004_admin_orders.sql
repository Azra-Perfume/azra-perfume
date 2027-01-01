ALTER TABLE orders ADD COLUMN owner_note TEXT NOT NULL DEFAULT '';
CREATE INDEX orders_phone_created ON orders(phone, created_at DESC);
ALTER TABLE combo_products ADD COLUMN active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1));
INSERT OR IGNORE INTO settings (key,value) VALUES ('delivery_charges','{}');
