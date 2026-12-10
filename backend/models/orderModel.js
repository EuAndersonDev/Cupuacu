const db = require('../config/db');

const createOrder = async (userId, totalPrice, items) => {
  const itemsJson = JSON.stringify(items);
  const [result] = await db.execute('CALL create_order(?, ?, ?)', [userId, totalPrice, itemsJson]);
  return result?.[0]?.[0]?.orderId;
};

const getOrdersByUser = async (userId) => {
  const [orders] = await db.query('SELECT * FROM orders WHERE user_id = ?', [userId]);
  return orders;
};

const getOrderById = async (orderId) => {
  const [rows] = await db.query('SELECT * FROM orders WHERE id = ?', [orderId]);
  return rows[0];
};

const getOrderDetails = async (orderId) => {
  const order = await getOrderById(orderId);
  const [orderItems] = await db.query('SELECT * FROM order_items WHERE order_id = ?', [orderId]);
  return { order, items: orderItems };
};

const updateOrder = async (orderId, items) => {
  const itemsJson = JSON.stringify(items);
  await db.execute('CALL update_order(?, ?)', [orderId, itemsJson]);
  return { orderId, items };
};

const deleteOrder = async (orderId) => {
  await db.query('DELETE FROM order_items WHERE order_id = ?', [orderId]);
  await db.query('DELETE FROM orders WHERE id = ?', [orderId]);
};

module.exports = {
  createOrder,
  getOrdersByUser,
  getOrderById,
  getOrderDetails,
  updateOrder,
  deleteOrder,
};
