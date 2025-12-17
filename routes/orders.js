const express = require("express");
const router = express.Router();

const {
  placeOrder,
  getMyOrders,
  getSingleOrder,
  cancelOrder
} = require("../controllers/orderController");

const auth = require("../middlewares/authMiddleware");

router.post("/", auth, placeOrder);

router.get("/", auth, getMyOrders);

/* ✅ CANCEL ORDER MUST COME BEFORE :orderId */
router.put("/cancel/:orderId", auth, cancelOrder);

router.get("/:orderId", auth, getSingleOrder);

module.exports = router;
