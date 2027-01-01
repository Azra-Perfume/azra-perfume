CREATE TABLE order_rate_limits (
  client_key TEXT NOT NULL,
  window_id INTEGER NOT NULL,
  requests INTEGER NOT NULL CHECK (requests >= 0),
  PRIMARY KEY (client_key, window_id)
);
CREATE INDEX order_rate_window ON order_rate_limits(window_id);
