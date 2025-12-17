const Order = require("../models/Order");
const Cart = require("../models/Cart");

/* =========================
   PLACE ORDER
   ========================= */
const placeOrder = async (req, res) => {
  try {
    const userId =
      req.userData?.id ||
      req.user?.id ||
      req.userId;

    const { shippingAddress, paymentMethod } = req.body;

    if (!shippingAddress) {
      return res.status(400).json({ error: "Shipping address required" });
    }

    const cart = await Cart.findOne({ userId }).populate("items.productId");

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ error: "Cart is empty" });
    }

    const totalAmount = cart.items.reduce(
      (sum, item) => sum + item.productId.price * item.qty,
      0
    );

    const order = await Order.create({
      userId,
      items: cart.items.map(item => ({
        productId: item.productId._id,
        qty: item.qty
      })),
      totalAmount,
      shippingAddress,
      paymentMethod: paymentMethod || "COD",
      paymentStatus: paymentMethod === "ONLINE" ? "Paid" : "Pending",
      status: "Placed"
    });

    cart.items = [];
    await cart.save();

    res.status(201).json({
      message: "Order placed successfully",
      order
    });
  } catch (err) {
    console.error("PLACE ORDER ERROR:", err);
    res.status(500).json({ error: err.message });
  }
};

/* =========================
   GET MY ORDERS
   ========================= */
const getMyOrders = async (req, res) => {
  try {
    const userId =
      req.userData?.id ||
      req.user?.id ||
      req.userId;

    const orders = await Order.find({ userId })
      .populate("items.productId")
      .sort({ createdAt: -1 });

    res.status(200).json(orders);
  } catch (err) {
    console.error("GET MY ORDERS ERROR:", err);
    res.status(500).json({ error: err.message });
  }
};

/* =========================
   GET SINGLE ORDER
   ========================= */
const getSingleOrder = async (req, res) => {
  try {
    const userId =
      req.userData?.id ||
      req.user?.id ||
      req.userId;

    const { orderId } = req.params;

    const order = await Order.findOne({
      _id: orderId,
      userId
    }).populate("items.productId");

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    res.status(200).json(order);
  } catch (err) {
    console.error("GET SINGLE ORDER ERROR:", err);
    res.status(500).json({ error: err.message });
  }
};

/* =========================
   CANCEL ORDER
   ========================= */
const cancelOrder = async (req, res) => {
  try {
    const userId = req.userData.id;
    const { orderId } = req.params;

    const order = await Order.findOne({
      _id: orderId,
      userId
    });

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    if (order.status === "Delivered") {
      return res
        .status(400)
        .json({ error: "Delivered orders cannot be cancelled" });
    }

    if (order.status === "Cancelled") {
      return res
        .status(400)
        .json({ error: "Order already cancelled" });
    }

    // ✅ Cancel order
    order.status = "Cancelled";

    // ✅ Payment status must respect enum
    if (order.paymentMethod !== "COD") {
      order.paymentStatus = "Refunded";
    }
    // COD → keep paymentStatus as "Pending"

    await order.save();

    res.status(200).json({
      message: "Order cancelled successfully"
    });

  } catch (err) {
    console.error("CANCEL ORDER ERROR:", err);
    res.status(500).json({ error: err.message });
  }
};


module.exports = {
  placeOrder,
  getMyOrders,
  getSingleOrder,
  cancelOrder
};
