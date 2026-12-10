const orderModel = require("../models/orderModel");
const productModel = require("../models/productModel");

const isPositiveInt = (value) => Number.isInteger(value) && value > 0;

// Valida os itens e busca o preço de cada produto NO BANCO.
// O preço enviado pelo cliente é ignorado.
const buildPricedItems = async (items) => {
  if (!Array.isArray(items) || items.length === 0) {
    return { error: "items é obrigatório e deve ser um array não vazio" };
  }

  for (const item of items) {
    if (!isPositiveInt(item?.product_id) || !isPositiveInt(item?.quantity)) {
      return { error: "Todos os itens devem ter product_id e quantity inteiros positivos" };
    }
  }

  const ids = [...new Set(items.map((item) => item.product_id))];
  const prices = await productModel.getPricesByIds(ids);

  const priced = [];
  for (const item of items) {
    const price = prices.get(item.product_id);
    if (price === undefined) {
      return { error: `Produto ${item.product_id} não encontrado` };
    }
    // "price" e "unit_price": as procedures create_order/update_order leem caminhos diferentes
    priced.push({ product_id: item.product_id, quantity: item.quantity, price, unit_price: price });
  }

  const totalAmount = priced.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return { items: priced, totalAmount: Math.round(totalAmount * 100) / 100 };
};

// Carrega o pedido e garante que pertence ao usuário do token (ou que ele é admin)
const loadOwnedOrder = async (req, res) => {
  const orderId = Number(req.params.orderId);
  if (!isPositiveInt(orderId)) {
    res.status(400).json({ message: "orderId inválido" });
    return null;
  }

  const order = await orderModel.getOrderById(orderId);
  if (!order || (order.user_id !== req.user.id && req.user.role !== "admin")) {
    res.status(404).json({ message: "Pedido não encontrado" });
    return null;
  }
  return order;
};

const createOrder = async (req, res) => {
  try {
    const result = await buildPricedItems(req.body?.items);
    if (result.error) {
      return res.status(400).json({ message: result.error });
    }

    const orderId = await orderModel.createOrder(req.user.id, result.totalAmount, result.items);
    return res.status(201).json({ message: "Pedido criado com sucesso", orderId, totalAmount: result.totalAmount });
  } catch (error) {
    console.error("Erro ao criar pedido:", error);
    return res.status(500).json({ message: "Erro ao criar pedido" });
  }
};

const getOrdersByUser = async (req, res) => {
  const userId = Number(req.params.userId);
  if (!isPositiveInt(userId)) {
    return res.status(400).json({ message: "userId inválido" });
  }

  try {
    const orders = await orderModel.getOrdersByUser(userId);
    return res.status(200).json(orders);
  } catch (error) {
    console.error("Erro ao obter pedidos:", error);
    return res.status(500).json({ message: "Erro ao obter pedidos" });
  }
};

const getOrderDetails = async (req, res) => {
  try {
    const order = await loadOwnedOrder(req, res);
    if (!order) return;

    const details = await orderModel.getOrderDetails(order.id);
    return res.status(200).json(details);
  } catch (error) {
    console.error("Erro ao obter detalhes do pedido:", error);
    return res.status(500).json({ message: "Erro ao obter detalhes do pedido" });
  }
};

const updateOrder = async (req, res) => {
  try {
    const order = await loadOwnedOrder(req, res);
    if (!order) return;

    const result = await buildPricedItems(req.body?.items);
    if (result.error) {
      return res.status(400).json({ message: result.error });
    }

    const updatedOrder = await orderModel.updateOrder(order.id, result.items);
    return res.status(200).json({ message: "Pedido atualizado com sucesso", updatedOrder });
  } catch (error) {
    console.error("Erro ao atualizar pedido:", error);
    return res.status(500).json({ message: "Erro ao atualizar pedido" });
  }
};

const deleteOrder = async (req, res) => {
  try {
    const order = await loadOwnedOrder(req, res);
    if (!order) return;

    await orderModel.deleteOrder(order.id);
    return res.status(200).json({ message: "Pedido deletado com sucesso" });
  } catch (error) {
    console.error("Erro ao deletar pedido:", error);
    return res.status(500).json({ message: "Erro ao deletar pedido" });
  }
};

module.exports = {
  createOrder,
  getOrdersByUser,
  getOrderDetails,
  updateOrder,
  deleteOrder,
};
