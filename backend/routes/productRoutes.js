const express = require("express");
const router = express.Router();
const productController = require("../controllers/productController");
const { authenticate, requireAdmin } = require("../middleware/auth");

// Leitura pública
router.get("/products", productController.getAll);
router.get("/products/:id", productController.getProductById);

// Escrita apenas para administradores
router.post("/products", authenticate, requireAdmin, productController.createProduct);
router.put("/products/:id", authenticate, requireAdmin, productController.updateProduct);
router.delete("/products/:id", authenticate, requireAdmin, productController.deleteProduct);

// Compra exige login
router.post("/products/:id/decreaseStock", authenticate, productController.decreaseStock);

module.exports = router;
