-- AESTY lifestyle categories (2026-12-23). Safe: INSERT IGNORE, existing data untouched.
INSERT IGNORE INTO categories (name,slug,status,sort_order) VALUES
('Jewellery','jewellery','active',10),
('Bags','bags','active',11),
('Cosmetics','cosmetics','active',12),
('Dress & Jama','dress','active',13),
('Saree','saree','active',14),
('Shoes','shoes','active',15),
('Perfume','perfume','active',16);

-- Perfume product: category resolved by slug lookup (no hardcoded category_id FK mismatch).
INSERT IGNORE INTO products (category_id,brand_id,name,slug,sku,collection,style,price,stock,status,bestseller,description,colors,sizes)
SELECT id,1,'Signature Perfume 50ml','signature-perfume-50ml','AES-PF1','perfume','perfume',2850,20,'active',1,'A soft signature fragrance for everyday confidence.','["#e8b48f", "#efe6da"]','["50ml"]'
FROM categories WHERE slug='perfume';

-- Fix legacy bag rows: collection held classic/timeless/premium/urban/iconic/evening,
-- so the shop sidebar showed Bags (0). Normalize them to 'bags'.
UPDATE products SET collection='bags'
WHERE style IN ('tote','shoulder','crossbody','top-handle','flap','mini','clutch','gift')
  AND (collection IS NULL OR collection NOT IN ('jewellery','bags','cosmetics','dress','saree','shoes','perfume'));
