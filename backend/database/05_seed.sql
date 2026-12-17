-- =====================================================================
-- SEED DATA — realistic sample data for demo
-- =====================================================================
USE supermarket_db;

-- Users (password for all demo users = "1234" — hash is bcrypt demo value)
INSERT INTO users (username, password_hash, full_name, role) VALUES
('admin',   '$2b$10$abcdefghijklmnopqrstuv1234567890abcdefghij', 'System Admin',  'admin'),
('manager', '$2b$10$abcdefghijklmnopqrstuv1234567890abcdefghij', 'Store Manager', 'manager'),
('cashier', '$2b$10$abcdefghijklmnopqrstuv1234567890abcdefghij', 'Sara Ali',      'cashier');

-- Categories
INSERT INTO categories (name, description) VALUES
('Dairy',       'Milk, cheese and dairy products'),
('Bakery',      'Bread, pastries and baked goods'),
('Beverages',   'Juices, soft drinks and water'),
('Snacks',      'Chips, chocolates and sweets'),
('Fruits',      'Fresh seasonal fruits'),
('Vegetables',  'Fresh vegetables'),
('Meat',        'Red meat and poultry'),
('Cleaning',    'Household cleaning supplies');

-- Suppliers
INSERT INTO suppliers (name, contact_name, phone, email, address) VALUES
('Al-Rawabi Dairy',    'Ahmad Hassan',  '0790001111', 'sales@rawabi.jo',    'Amman, Jordan'),
('Modern Bakery Co.',  'Rania Omar',    '0790002222', 'info@modernbakery.jo','Zarqa, Jordan'),
('Refresh Beverages',  'Khaled Saleh',  '0790003333', 'order@refresh.jo',   'Amman, Jordan'),
('Fresh Farms',        'Layla Mahmoud', '0790004444', 'contact@freshfarms.jo','Irbid, Jordan'),
('CleanPro Supplies',  'Omar Bader',    '0790005555', 'sales@cleanpro.jo',  'Amman, Jordan');

-- Warehouses
INSERT INTO warehouses (name, location, manager_name, phone) VALUES
('Main Warehouse — Amman',   'Amman, Sweileh Industrial Zone', 'Yousef Nabulsi', '065551001'),
('North Branch — Irbid',     'Irbid, King Abdullah St.',        'Hala Khatib',    '027771002'),
('South Branch — Aqaba',     'Aqaba, Port Road',                'Saeed Mansour',  '032221003');

-- Products
INSERT INTO products (name, description, category_id, supplier_id, unit_price, unit, barcode) VALUES
('Fresh Milk 1L',         'Full-fat cow milk',              1, 1, 0.95, 'bottle', '6291001000011'),
('Labaneh 500g',          'Traditional Jordanian labaneh',  1, 1, 2.20, 'tub',    '6291001000012'),
('White Bread',           'Standard white loaf',            2, 2, 0.50, 'loaf',   '6291001000021'),
('Croissant',             'Butter croissant',               2, 2, 0.75, 'piece',  '6291001000022'),
('Orange Juice 1L',       '100% natural orange juice',      3, 3, 1.80, 'bottle', '6291001000031'),
('Mineral Water 1.5L',    'Spring water',                   3, 3, 0.40, 'bottle', '6291001000032'),
('Potato Chips',          'Salted potato chips 150g',       4, 3, 0.90, 'bag',    '6291001000041'),
('Dark Chocolate 100g',   '70% cocoa',                       4, 3, 1.50, 'bar',    '6291001000042'),
('Apples 1kg',            'Red delicious apples',           5, 4, 1.20, 'kg',     '6291001000051'),
('Bananas 1kg',           'Fresh bananas',                   5, 4, 0.80, 'kg',     '6291001000052'),
('Tomatoes 1kg',          'Locally grown tomatoes',         6, 4, 0.70, 'kg',     '6291001000061'),
('Cucumbers 1kg',         'Fresh cucumbers',                 6, 4, 0.60, 'kg',     '6291001000062'),
('Chicken Breast 1kg',    'Boneless chicken breast',        7, 4, 4.50, 'kg',     '6291001000071'),
('Ground Beef 1kg',       'Fresh ground beef',               7, 4, 7.80, 'kg',     '6291001000072'),
('Dish Soap 500ml',       'Lemon scent dish soap',           8, 5, 1.10, 'bottle', '6291001000081'),
('Laundry Detergent 2kg', 'Concentrated powder',             8, 5, 5.50, 'pack',   '6291001000082');

-- Inventory (spread products across 3 warehouses)
INSERT INTO inventory (product_id, warehouse_id, quantity, reorder_level) VALUES
 (1,1,120,20),(1,2, 60,15),(1,3, 40,10),
 (2,1, 80,15),(2,2, 50,10),(2,3, 30,10),
 (3,1,200,30),(3,2,100,20),(3,3, 50,15),
 (4,1,150,25),(4,2, 70,15),(4,3, 40,10),
 (5,1, 90,15),(5,2, 45,10),(5,3, 20, 8),
 (6,1,300,50),(6,2,150,30),(6,3,100,20),
 (7,1,110,20),(7,2, 55,10),(7,3, 25, 8),
 (8,1, 70,15),(8,2, 35, 8),(8,3, 15, 5),
 (9,1,200,30),(9,2,120,20),(9,3, 80,15),
(10,1,180,30),(10,2,100,20),(10,3, 60,15),
(11,1,220,40),(11,2,140,25),(11,3, 90,20),
(12,1,200,40),(12,2,130,25),(12,3, 85,20),
(13,1, 60,10),(13,2, 30, 8),(13,3, 15, 5),
(14,1, 50,10),(14,2, 25, 8),(14,3, 12, 5),
(15,1,140,20),(15,2, 80,15),(15,3, 40,10),
(16,1, 60,10),(16,2, 35, 8),(16,3, 18, 5);

-- Customers
INSERT INTO customers (full_name, email, phone, address, city) VALUES
('Ahmad Al-Masri',    'ahmad.masri@email.com',  '0791111001', 'Jabal Amman, St. 5',  'Amman'),
('Sara Khalil',       'sara.khalil@email.com',  '0791111002', 'Sweileh, Block 2',    'Amman'),
('Mohammad Yousef',   'mohammad.y@email.com',    '0791111003', 'Irbid City Center',   'Irbid'),
('Layla Obeidat',     'layla.o@email.com',       '0791111004', 'Zarqa New, St. 10',   'Zarqa'),
('Tariq Saleh',       'tariq.saleh@email.com',  '0791111005', 'Aqaba, Al-Shati St.', 'Aqaba'),
('Noor Hamdan',       'noor.hamdan@email.com',  '0791111006', 'Madaba, Main St.',    'Madaba'),
('Omar Khatib',       'omar.khatib@email.com',  '0791111007', 'Salt, Upper St.',     'Salt'),
('Rania Darwish',     'rania.d@email.com',       '0791111008', 'Jerash, Castle Area', 'Jerash');

-- Sample Orders (done via direct INSERT to keep seed deterministic;
-- production code uses sp_place_order instead)
INSERT INTO orders (customer_id, warehouse_id, order_date, status, channel) VALUES
(1, 1, '2026-04-10 10:15:00', 'delivered', 'online'),
(2, 1, '2026-04-12 14:20:00', 'delivered', 'online'),
(3, 2, '2026-04-15 09:45:00', 'shipped',   'in_store'),
(4, 1, '2026-04-18 18:00:00', 'paid',      'online'),
(5, 3, '2026-04-20 11:30:00', 'pending',   'online'),
(1, 1, '2026-04-22 13:15:00', 'delivered', 'online'),
(6, 2, '2026-04-23 16:10:00', 'delivered', 'in_store');

-- Order Items (triggers will update stock & order totals automatically)
INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES
(1, 1, 4, 0.95),(1, 3, 2, 0.50),(1, 5, 3, 1.80),
(2, 9, 2, 1.20),(2,11, 1, 0.70),(2, 7, 2, 0.90),
(3,13, 1, 4.50),(3, 6, 6, 0.40),
(4, 2, 2, 2.20),(4, 8, 3, 1.50),(4,15, 1, 1.10),
(5,10, 3, 0.80),(5,12, 2, 0.60),
(6, 4, 4, 0.75),(6, 5, 2, 1.80),(6, 1, 2, 0.95),
(7,14, 1, 7.80),(7,16, 1, 5.50),(7, 3, 3, 0.50);
