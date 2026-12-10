const express = require("express");
const router = express.Router();
const cartController = require("../controllers/cartController");
const { authenticate } = require("../middleware/auth");

// Todas as rotas do carrinho usam o usuário do token
router.use("/cart", authenticate);

router.post("/cart", cartController.addItemToCart);
router.put("/cart", cartController.updateCartItem);
router.delete("/cart", cartController.deleteCartItem);
router.get("/cart/items", cartController.getCartItems);
router.delete("/cart/items/:id", cartController.deleteCartItemById);
router.get("/cart/:id", cartController.getCartItem);

module.exports = router;
