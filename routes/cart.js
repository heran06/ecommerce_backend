const express = require("express");
const router = express.Router();
const authMiddleware = require("../middlewares/authMiddleware");

const {
  getCart,
  addToCart,
  decreaseQty,
  removeItem,
  clearCart
} = require("../controllers/cartController");

router.get("/", authMiddleware, getCart);
router.post("/add", authMiddleware, addToCart);
router.post("/decrease", authMiddleware, decreaseQty);
router.post("/remove", authMiddleware, removeItem);
router.post("/clear", authMiddleware, clearCart);

module.exports = router;
