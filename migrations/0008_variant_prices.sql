-- Authorised storefront price update. Changes only the ten existing variant prices.
UPDATE variants SET price_bdt=449 WHERE size_ml=6 AND product_id IN ('oriental-oud','oud-noor','rose-milk','hugo-boss','dolce-vita');
UPDATE variants SET price_bdt=549 WHERE size_ml=10 AND product_id IN ('oriental-oud','oud-noor','rose-milk','hugo-boss','dolce-vita');

-- Reverse SQL (run manually only if the owner explicitly requests rollback):
-- UPDATE variants SET price_bdt=399 WHERE size_ml IN (6,10) AND product_id IN ('oriental-oud','oud-noor','rose-milk','hugo-boss','dolce-vita');
