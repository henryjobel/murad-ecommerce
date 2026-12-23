-- AESTY category mapping fix — BACKUP first, then import. Idempotent.

-- Category mapping fix: lifestyle categories were inserted without fixed ids,
-- then products were seeded with hardcoded category_id 10-16, shifting labels
-- by one (Pearl Necklace showed as Bags; sidebar Bags 24 / Jewellery 0).
-- Style is authoritative; re-point every product to the category matching its style.
INSERT IGNORE INTO categories (name,slug,status,sort_order) VALUES
('Jewellery','jewellery','active',10),('Bags','bags','active',11),('Cosmetics','cosmetics','active',12),
('Dress & Jama','dress','active',13),('Saree','saree','active',14),('Shoes','shoes','active',15),('Perfume','perfume','active',16);
UPDATE products p JOIN categories c ON c.slug='jewellery' SET p.category_id=c.id,p.collection='jewellery'
 WHERE p.style IN ('necklace','bracelet','ring','pendant','earring','earrings');
UPDATE products p JOIN categories c ON c.slug='bags' SET p.category_id=c.id,p.collection='bags'
 WHERE p.style IN ('tote','shoulder','crossbody','top-handle','flap','mini','clutch','gift');
UPDATE products p JOIN categories c ON c.slug='cosmetics' SET p.category_id=c.id,p.collection='cosmetics'
 WHERE p.style IN ('makeup','lipstick','skincare');
UPDATE products p JOIN categories c ON c.slug='dress' SET p.category_id=c.id,p.collection='dress'
 WHERE p.style IN ('gown','midi','wrap','trousers','kurti');
UPDATE products p JOIN categories c ON c.slug='saree' SET p.category_id=c.id,p.collection='saree'
 WHERE p.style IN ('jamdani','silk','festive');
UPDATE products p JOIN categories c ON c.slug='shoes' SET p.category_id=c.id,p.collection='shoes'
 WHERE p.style IN ('heels','shoes');
UPDATE products p JOIN categories c ON c.slug='perfume' SET p.category_id=c.id,p.collection='perfume'
 WHERE p.style IN ('perfume');
