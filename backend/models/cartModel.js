const db = require('../config/db');

// Todas as operações são sempre filtradas pelo usuário dono do carrinho.

const addItemToCart = async (userId, productId, quantity) => {
    const [existingItem] = await db.query(
        "SELECT id, quantity FROM cart WHERE product_id = ? AND user_id = ?",
        [productId, userId]
    );

    if (existingItem.length > 0) {
        await db.query(
            "UPDATE cart SET quantity = quantity + ? WHERE id = ? AND user_id = ?",
            [quantity, existingItem[0].id, userId]
        );
    } else {
        await db.query(
            "INSERT INTO cart (product_id, user_id, quantity) VALUES (?, ?, ?)",
            [productId, userId, quantity]
        );
    }
};

const updateCartItem = async (userId, productId, quantity) => {
    const [result] = await db.query(
        "UPDATE cart SET quantity = ? WHERE product_id = ? AND user_id = ?",
        [quantity, productId, userId]
    );
    return result.affectedRows > 0;
};

const deleteCartItem = async (userId, productId) => {
    const [result] = await db.query(
        "DELETE FROM cart WHERE product_id = ? AND user_id = ?",
        [productId, userId]
    );
    return result.affectedRows > 0;
};

const deleteCartItemById = async (userId, cartItemId) => {
    const [result] = await db.query(
        "DELETE FROM cart WHERE id = ? AND user_id = ?",
        [cartItemId, userId]
    );
    return result.affectedRows > 0;
};

const getCartItems = async (userId) => {
    const [cart] = await db.query(
        `SELECT c.id, c.product_id, c.quantity, p.name AS product_name, p.price, p.image
         FROM cart c
         JOIN products p ON p.id = c.product_id
         WHERE c.user_id = ?`,
        [userId]
    );
    return cart;
};

const getCartItem = async (userId, productId) => {
    const [rows] = await db.query(
        "SELECT id, product_id, quantity FROM cart WHERE product_id = ? AND user_id = ?",
        [productId, userId]
    );
    return rows[0];
};

module.exports = {
    addItemToCart,
    updateCartItem,
    deleteCartItem,
    deleteCartItemById,
    getCartItems,
    getCartItem,
};
