const cartModel = require("../models/cartModel");

const isPositiveInt = (value) => Number.isInteger(value) && value > 0;

const addItemToCart = async (req, res) => {
    const { productId, quantity = 1 } = req.body || {};
    if (!isPositiveInt(productId) || !isPositiveInt(quantity)) {
        return res.status(400).json({ message: "productId e quantity devem ser inteiros positivos" });
    }

    try {
        await cartModel.addItemToCart(req.user.id, productId, quantity);
        return res.status(201).json({ message: "Item added to cart" });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

const updateCartItem = async (req, res) => {
    const { productId, quantity } = req.body || {};
    if (!isPositiveInt(productId) || !isPositiveInt(quantity)) {
        return res.status(400).json({ message: "productId e quantity devem ser inteiros positivos" });
    }

    try {
        const updated = await cartModel.updateCartItem(req.user.id, productId, quantity);
        if (!updated) {
            return res.status(404).json({ message: "Item not found" });
        }
        return res.status(200).json({ message: "Item updated" });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

const deleteCartItem = async (req, res) => {
    const { productId } = req.body || {};
    if (!isPositiveInt(productId)) {
        return res.status(400).json({ message: "productId deve ser um inteiro positivo" });
    }

    try {
        const deleted = await cartModel.deleteCartItem(req.user.id, productId);
        if (!deleted) {
            return res.status(404).json({ message: "Item not found" });
        }
        return res.status(200).json({ message: "Item deleted" });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

const deleteCartItemById = async (req, res) => {
    const cartItemId = Number(req.params.id);
    if (!isPositiveInt(cartItemId)) {
        return res.status(400).json({ message: "id inválido" });
    }

    try {
        const deleted = await cartModel.deleteCartItemById(req.user.id, cartItemId);
        if (!deleted) {
            return res.status(404).json({ message: "Item not found" });
        }
        return res.status(200).json({ message: "Item deleted" });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

const getCartItems = async (req, res) => {
    try {
        const cart = await cartModel.getCartItems(req.user.id);
        return res.status(200).json(cart);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

// GET /cart/:id -> item do carrinho do usuário para o produto :id
const getCartItem = async (req, res) => {
    const productId = Number(req.params.id);
    if (!isPositiveInt(productId)) {
        return res.status(400).json({ message: "id inválido" });
    }

    try {
        const cartItem = await cartModel.getCartItem(req.user.id, productId);
        if (!cartItem) {
            return res.status(404).json({ message: "Item not found" });
        }
        return res.status(200).json(cartItem);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

module.exports = {
    addItemToCart,
    updateCartItem,
    deleteCartItem,
    deleteCartItemById,
    getCartItems,
    getCartItem,
};
