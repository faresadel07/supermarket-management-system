-- =====================================================================
-- Online SuperMarket Management System — Database Schema
-- Advanced Database Systems Course — 2nd Semester 2025/2026
-- Database: MySQL 8.x
-- =====================================================================

DROP DATABASE IF EXISTS supermarket_db;
CREATE DATABASE supermarket_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE supermarket_db;

-- ---------------------------------------------------------------------
-- 1) Users (for login & role-based security)
-- ---------------------------------------------------------------------
CREATE TABLE users (
  user_id       INT AUTO_INCREMENT PRIMARY KEY,
  username      VARCHAR(50)  NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  full_name     VARCHAR(100) NOT NULL,
  role          ENUM('admin','manager','cashier') NOT NULL DEFAULT 'cashier',
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 2) Categories
-- ---------------------------------------------------------------------
CREATE TABLE categories (
  category_id   INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(80) NOT NULL UNIQUE,
  description   VARCHAR(255)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 3) Suppliers
-- ---------------------------------------------------------------------
CREATE TABLE suppliers (
  supplier_id   INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  contact_name  VARCHAR(100),
  phone         VARCHAR(30),
  email         VARCHAR(100),
  address       VARCHAR(255)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 4) Products
-- ---------------------------------------------------------------------
CREATE TABLE products (
  product_id    INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(150) NOT NULL,
  description   TEXT,
  category_id   INT NOT NULL,
  supplier_id   INT,
  unit_price    DECIMAL(10,2) NOT NULL CHECK (unit_price >= 0),
  unit          VARCHAR(20) NOT NULL DEFAULT 'piece',
  barcode       VARCHAR(50) UNIQUE,
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_prod_category FOREIGN KEY (category_id) REFERENCES categories(category_id),
  CONSTRAINT fk_prod_supplier FOREIGN KEY (supplier_id) REFERENCES suppliers(supplier_id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_name ON products(name);

-- ---------------------------------------------------------------------
-- 5) Warehouses
-- ---------------------------------------------------------------------
CREATE TABLE warehouses (
  warehouse_id  INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(100) NOT NULL UNIQUE,
  location      VARCHAR(255) NOT NULL,
  manager_name  VARCHAR(100),
  phone         VARCHAR(30)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 6) Inventory (per-warehouse stock)
-- ---------------------------------------------------------------------
CREATE TABLE inventory (
  inventory_id   INT AUTO_INCREMENT PRIMARY KEY,
  product_id     INT NOT NULL,
  warehouse_id   INT NOT NULL,
  quantity       INT NOT NULL DEFAULT 0 CHECK (quantity >= 0),
  reorder_level  INT NOT NULL DEFAULT 10,
  last_updated   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT uq_inventory UNIQUE (product_id, warehouse_id),
  CONSTRAINT fk_inv_product   FOREIGN KEY (product_id)   REFERENCES products(product_id)   ON DELETE CASCADE,
  CONSTRAINT fk_inv_warehouse FOREIGN KEY (warehouse_id) REFERENCES warehouses(warehouse_id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 7) Customers
-- ---------------------------------------------------------------------
CREATE TABLE customers (
  customer_id   INT AUTO_INCREMENT PRIMARY KEY,
  full_name     VARCHAR(100) NOT NULL,
  email         VARCHAR(100) UNIQUE,
  phone         VARCHAR(30),
  address       VARCHAR(255),
  city          VARCHAR(80),
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 8) Orders
-- ---------------------------------------------------------------------
CREATE TABLE orders (
  order_id      INT AUTO_INCREMENT PRIMARY KEY,
  customer_id   INT NOT NULL,
  warehouse_id  INT NOT NULL,
  order_date    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  status        ENUM('pending','paid','shipped','delivered','cancelled') NOT NULL DEFAULT 'pending',
  channel       ENUM('online','in_store') NOT NULL DEFAULT 'online',
  total_amount  DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  CONSTRAINT fk_order_customer  FOREIGN KEY (customer_id)  REFERENCES customers(customer_id),
  CONSTRAINT fk_order_warehouse FOREIGN KEY (warehouse_id) REFERENCES warehouses(warehouse_id)
) ENGINE=InnoDB;

CREATE INDEX idx_orders_customer ON orders(customer_id);
CREATE INDEX idx_orders_date ON orders(order_date);

-- ---------------------------------------------------------------------
-- 9) Order Items
-- ---------------------------------------------------------------------
CREATE TABLE order_items (
  order_item_id INT AUTO_INCREMENT PRIMARY KEY,
  order_id      INT NOT NULL,
  product_id    INT NOT NULL,
  quantity      INT NOT NULL CHECK (quantity > 0),
  unit_price    DECIMAL(10,2) NOT NULL CHECK (unit_price >= 0),
  subtotal      DECIMAL(12,2) GENERATED ALWAYS AS (quantity * unit_price) STORED,
  CONSTRAINT fk_item_order   FOREIGN KEY (order_id)   REFERENCES orders(order_id)   ON DELETE CASCADE,
  CONSTRAINT fk_item_product FOREIGN KEY (product_id) REFERENCES products(product_id)
) ENGINE=InnoDB;

CREATE INDEX idx_items_order ON order_items(order_id);
CREATE INDEX idx_items_product ON order_items(product_id);
