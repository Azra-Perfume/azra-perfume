ALTER TABLE product_images DROP COLUMN r2_key;

UPDATE product_images SET local_path = CASE id
  WHEN 'oriental-oud-pair' THEN '/assets/products/oriental-oud/oriental-oud-pair.webp'
  WHEN 'oriental-oud-10-studio' THEN '/assets/products/oriental-oud/oriental-oud-10-studio.webp'
  WHEN 'oriental-oud-10-original' THEN '/assets/products/oriental-oud/oriental-oud-10-original.webp'
  WHEN 'oriental-oud-6-original' THEN '/assets/products/oriental-oud/oriental-oud-6-original.webp'
  WHEN 'oud-noor-pair' THEN '/assets/products/oud-noor/oud-noor-pair.webp'
  WHEN 'oud-noor-10-studio' THEN '/assets/products/oud-noor/oud-noor-10-studio.webp'
  WHEN 'oud-noor-10-original' THEN '/assets/products/oud-noor/oud-noor-10-original.webp'
  WHEN 'oud-noor-6-original' THEN '/assets/products/oud-noor/oud-noor-6-original.webp'
  WHEN 'rose-milk-pair' THEN '/assets/products/rose-milk/rose-milk-pair.webp'
  WHEN 'rose-milk-10-studio' THEN '/assets/products/rose-milk/rose-milk-10-studio.webp'
  WHEN 'rose-milk-10-original' THEN '/assets/products/rose-milk/rose-milk-10-original.webp'
  WHEN 'rose-milk-6-original' THEN '/assets/products/rose-milk/rose-milk-6-original.webp'
  WHEN 'hugo-boss-pair' THEN '/assets/products/hugo-boss/hugo-boss-pair.webp'
  WHEN 'hugo-boss-10-studio' THEN '/assets/products/hugo-boss/hugo-boss-10-studio.webp'
  WHEN 'hugo-boss-10-original' THEN '/assets/products/hugo-boss/hugo-boss-10-original.webp'
  WHEN 'hugo-boss-6-original' THEN '/assets/products/hugo-boss/hugo-boss-6-original.webp'
  WHEN 'dolce-vita-pair' THEN '/assets/products/dolce-vita/dolce-vita-pair.webp'
  WHEN 'dolce-vita-10-studio' THEN '/assets/products/dolce-vita/dolce-vita-10-studio.webp'
  WHEN 'dolce-vita-10-original' THEN '/assets/products/dolce-vita/dolce-vita-10-original.webp'
  WHEN 'dolce-vita-6-original' THEN '/assets/products/dolce-vita/dolce-vita-6-original.webp'
  ELSE local_path
END
WHERE id IN (
  'oriental-oud-pair', 'oriental-oud-10-studio', 'oriental-oud-10-original', 'oriental-oud-6-original',
  'oud-noor-pair', 'oud-noor-10-studio', 'oud-noor-10-original', 'oud-noor-6-original',
  'rose-milk-pair', 'rose-milk-10-studio', 'rose-milk-10-original', 'rose-milk-6-original',
  'hugo-boss-pair', 'hugo-boss-10-studio', 'hugo-boss-10-original', 'hugo-boss-6-original',
  'dolce-vita-pair', 'dolce-vita-10-studio', 'dolce-vita-10-original', 'dolce-vita-6-original'
);
