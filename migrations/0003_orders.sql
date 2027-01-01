CREATE TABLE orders (
  id TEXT PRIMARY KEY,
  order_number TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  address TEXT NOT NULL,
  area TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  subtotal_bdt INTEGER NOT NULL CHECK (subtotal_bdt >= 0),
  delivery_bdt INTEGER CHECK (delivery_bdt IS NULL OR delivery_bdt >= 0),
  total_bdt INTEGER CHECK (total_bdt IS NULL OR total_bdt >= 0),
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','confirmed','shipped','delivered','cancelled')),
  idempotency_key TEXT NOT NULL UNIQUE
);

CREATE TABLE order_items (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  line_type TEXT NOT NULL CHECK (line_type IN ('product','combo')),
  name_snapshot TEXT NOT NULL,
  size_ml INTEGER,
  quantity INTEGER NOT NULL CHECK (quantity BETWEEN 1 AND 20),
  unit_price_bdt INTEGER NOT NULL CHECK (unit_price_bdt >= 0),
  selection_snapshot TEXT
);

CREATE TABLE order_status_history (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  old_status TEXT,
  new_status TEXT NOT NULL,
  who TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX orders_created ON orders(created_at DESC);
CREATE INDEX orders_status_created ON orders(status, created_at DESC);
CREATE INDEX order_items_order ON order_items(order_id);
CREATE INDEX order_history_order ON order_status_history(order_id, created_at);
