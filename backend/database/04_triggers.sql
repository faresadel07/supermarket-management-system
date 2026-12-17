-- =====================================================================
-- TRIGGERS — Auto-update stock & order totals
-- =====================================================================
USE supermarket_db;

DELIMITER $$

-- When an order item is added -> reduce stock + update order total
DROP TRIGGER IF EXISTS trg_order_item_after_insert$$
CREATE TRIGGER trg_order_item_after_insert
AFTER INSERT ON order_items
FOR EACH ROW
BEGIN
  DECLARE v_warehouse INT;

  SELECT warehouse_id INTO v_warehouse
  FROM orders WHERE order_id = NEW.order_id;

  UPDATE inventory
  SET quantity = quantity - NEW.quantity
  WHERE product_id = NEW.product_id AND warehouse_id = v_warehouse;

  UPDATE orders
  SET total_amount = (
    SELECT COALESCE(SUM(subtotal),0) FROM order_items WHERE order_id = NEW.order_id
  )
  WHERE order_id = NEW.order_id;
END$$

-- When an order item is deleted -> return stock + update order total
DROP TRIGGER IF EXISTS trg_order_item_after_delete$$
CREATE TRIGGER trg_order_item_after_delete
AFTER DELETE ON order_items
FOR EACH ROW
BEGIN
  DECLARE v_warehouse INT;

  SELECT warehouse_id INTO v_warehouse
  FROM orders WHERE order_id = OLD.order_id;

  UPDATE inventory
  SET quantity = quantity + OLD.quantity
  WHERE product_id = OLD.product_id AND warehouse_id = v_warehouse;

  UPDATE orders
  SET total_amount = (
    SELECT COALESCE(SUM(subtotal),0) FROM order_items WHERE order_id = OLD.order_id
  )
  WHERE order_id = OLD.order_id;
END$$

-- When an order item's quantity is updated -> adjust stock + total
DROP TRIGGER IF EXISTS trg_order_item_after_update$$
CREATE TRIGGER trg_order_item_after_update
AFTER UPDATE ON order_items
FOR EACH ROW
BEGIN
  DECLARE v_warehouse INT;
  DECLARE v_diff INT;

  SELECT warehouse_id INTO v_warehouse
  FROM orders WHERE order_id = NEW.order_id;

  SET v_diff = NEW.quantity - OLD.quantity;

  UPDATE inventory
  SET quantity = quantity - v_diff
  WHERE product_id = NEW.product_id AND warehouse_id = v_warehouse;

  UPDATE orders
  SET total_amount = (
    SELECT COALESCE(SUM(subtotal),0) FROM order_items WHERE order_id = NEW.order_id
  )
  WHERE order_id = NEW.order_id;
END$$

DELIMITER ;
