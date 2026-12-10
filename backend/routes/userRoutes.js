const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");
const { authenticate, requireAdmin, requireSelfOrAdmin } = require("../middleware/auth");

router.get("/users", authenticate, requireAdmin, userController.getAll);
router.get("/users/:id", authenticate, requireSelfOrAdmin('id'), userController.getUserById);
router.put("/users/:id", authenticate, requireSelfOrAdmin('id'), userController.updateUser);
router.delete("/users/:id", authenticate, requireSelfOrAdmin('id'), userController.deleteUser);

module.exports = router;
