-- AESTY Phase 2 migration — idempotent. BACKUP database first (phpMyAdmin Export), then Import this file.
SET NAMES utf8mb4;
CREATE TABLE IF NOT EXISTS contact_messages (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL, email VARCHAR(190) NOT NULL, phone VARCHAR(30) NULL,
  topic VARCHAR(80) NOT NULL DEFAULT 'Other', message TEXT NOT NULL,
  status ENUM('new','read','replied') NOT NULL DEFAULT 'new',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, INDEX idx_contact_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(190) NOT NULL UNIQUE,
  status ENUM('subscribed','unsubscribed') NOT NULL DEFAULT 'subscribed',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS coupon_code VARCHAR(60) NULL;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS delivery_method VARCHAR(20) NOT NULL DEFAULT 'standard';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_account VARCHAR(60) NULL;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_txn VARCHAR(120) NULL;
INSERT IGNORE INTO coupons (code,type,value,min_order,status) VALUES ('AESTY10','percent',10,0,'active');
INSERT IGNORE INTO settings (setting_key,setting_value) VALUES
('bkash_number',''),('nagad_number',''),('contact_email',''),('contact_phone',''),('whatsapp_number',''),
('store_address','Dhaka, Bangladesh'),('order_note','We will call to confirm your order before dispatch.');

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

UPDATE products SET description=REPLACE(description,'Sample preview product. ','') WHERE description LIKE '%Sample preview product%';
