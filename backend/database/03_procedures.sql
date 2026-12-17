-- =====================================================================
-- STORED PROCEDURES & FUNCTIONS — Business Logic
-- Advanced SQL features: transactions, cursors, error handling
-- =====================================================================
USE supermarket_db;

DELIMITER $$

-- ---------------------------------------------------------------------
-- 1) sp_place_order — creates an order + items atomically
--    Uses TRANSACTION to keep data consistent
-- ---------------------------------------------------------------------
DROP PROCEDURE IF EXISTS sp_place_order$$
CREATE PROCEDURE sp_place_order (
  IN  p_customer_id   INT,
  IN  p_warehouse_id  INT,
  IN  p_channel       VARCHAR(20),
  IN  p_items_json    JSON,
  OUT p_new_order_id  INT
)
BEGIN
  DECLARE v_idx INT DEFAULT 0;
  DECLARE v_total_items INT;
  DECLARE v_product_id  INT;
  DECLARE v_quantity    INT;
  DECLARE v_unit_price  DECIMAL(10,2);
  DECLARE v_stock       INT;

  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    ROLLBACK;
    RESIGNAL;
  END;

  START TRANSACTION;

  INSERT INTO orders (customer_id, warehouse_id, channel, status, total_amount)
  VALUES (p_customer_id, p_warehouse_id, p_channel, 'pending', 0);

  SET p_new_order_id = LAST_INSERT_ID();
  SET v_total_items  = JSON_LENGTH(p_items_json);

  WHILE v_idx < v_total_items DO
    SET v_product_id = JSON_EXTRACT(p_items_json, CONCAT('$[', v_idx, '].product_id'));
    SET v_quantity   = JSON_EXTRACT(p_items_json, CONCAT('$[', v_idx, '].quantity'));

    SELECT unit_price INTO v_unit_price FROM products WHERE product_id = v_product_id;

    SELECT quantity INTO v_stock
    FROM inventory
    WHERE product_id = v_product_id AND warehouse_id = p_warehouse_id
    FOR UPDATE;

    IF v_stock IS NULL OR v_stock < v_quantity THEN
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Insufficient stock for one of the products';
    END IF;

    INSERT INTO order_items (order_id, product_id, quantity, unit_price)
    VALUES (p_new_order_id, v_product_id, v_quantity, v_unit_price);

    SET v_idx = v_idx + 1;
  END WHILE;

  -- order total is updated by the trigger; we just commit
  COMMIT;
END$$

-- ---------------------------------------------------------------------
-- 2) sp_restock_product — add stock to inventory (upsert)
-- ---------------------------------------------------------------------
DROP PROCEDURE IF EXISTS sp_restock_product$$
CREATE PROCEDURE sp_restock_product (
  IN p_product_id   INT,
  IN p_warehouse_id INT,
  IN p_quantity     INT
)
BEGIN
  IF p_quantity <= 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Quantity must be positive';
  END IF;

  INSERT INTO inventory (product_id, warehouse_id, quantity)
  VALUES (p_product_id, p_warehouse_id, p_quantity)
  ON DUPLICATE KEY UPDATE quantity = quantity + p_quantity;
END$$

-- ---------------------------------------------------------------------
-- 3) sp_cancel_order — cancels an order and returns stock
-- ---------------------------------------------------------------------
DROP PROCEDURE IF EXISTS sp_cancel_order$$
CREATE PROCEDURE sp_cancel_order (IN p_order_id INT)
BEGIN
  DECLARE v_status   VARCHAR(20);
  DECLARE v_warehouse INT;

  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    ROLLBACK;
    RESIGNAL;
  END;

  START TRANSACTION;

  SELECT status, warehouse_id INTO v_status, v_warehouse
  FROM orders WHERE order_id = p_order_id FOR UPDATE;

  IF v_status IS NULL THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Order not found';
  END IF;
  IF v_status = 'cancelled' THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Order already cancelled';
  END IF;

  -- return stock for every line
  UPDATE inventory i
  JOIN order_items oi ON oi.product_id = i.product_id
  SET i.quantity = i.quantity + oi.quantity
  WHERE oi.order_id = p_order_id AND i.warehouse_id = v_warehouse;

  UPDATE orders SET status = 'cancelled' WHERE order_id = p_order_id;

  COMMIT;
END$$

-- ---------------------------------------------------------------------
-- 4) sp_monthly_sales_report
-- ---------------------------------------------------------------------
DROP PROCEDURE IF EXISTS sp_monthly_sales_report$$
CREATE PROCEDURE sp_monthly_sales_report (IN p_year INT, IN p_month INT)
BEGIN
  SELECT
    DATE(o.order_date)               AS day,
    COUNT(*)                         AS orders_count,
    SUM(o.total_amount)              AS revenue
  FROM orders o
  WHERE YEAR(o.order_date)  = p_year
    AND MONTH(o.order_date) = p_month
    AND o.status <> 'cancelled'
  GROUP BY DATE(o.order_date)
  ORDER BY day;
END$$

-- ---------------------------------------------------------------------
-- 5) FUNCTION fn_customer_lifetime_value
-- ---------------------------------------------------------------------
DROP FUNCTION IF EXISTS fn_customer_lifetime_value$$
CREATE FUNCTION fn_customer_lifetime_value (p_customer_id INT)
RETURNS DECIMAL(12,2)
DETERMINISTIC
READS SQL DATA
BEGIN
  DECLARE v_total DECIMAL(12,2);
  SELECT COALESCE(SUM(total_amount),0) INTO v_total
  FROM orders
  WHERE customer_id = p_customer_id AND status <> 'cancelled';
  RETURN v_total;
END$$

DELIMITER ;
