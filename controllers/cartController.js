const Cart = require("../models/Cart");

const getCart = async (req, res) => {
  const userId = req.userData.id;

  const cart = await Cart.findOne({ userId })
    .populate("items.productId");

  res.status(200).json(cart || { items: [] });
};

const addToCart = async (req, res) => {
  const userId = req.userData.id;
  const { productId } = req.body;

  let cart = await Cart.findOne({ userId });

  if (!cart) {
    cart = await Cart.create({
      userId,
      items: [{ productId, qty: 1 }]
    });
    return res.status(201).json(cart);
  }

  const item = cart.items.find(
    (i) => i.productId.toString() === productId
  );

  if (item) {
    item.qty += 1;
  } else {
    cart.items.push({ productId, qty: 1 });
  }

  await cart.save();
  res.status(200).json(cart);
};

const decreaseQty = async (req, res) => {
  const userId = req.userData.id;
  const { productId } = req.body;

  const cart = await Cart.findOne({ userId });

  const item = cart.items.find(
    (i) => i.productId.toString() === productId
  );

  if (item.qty > 1) {
    item.qty -= 1;
  } else {
    cart.items = cart.items.filter(
      (i) => i.productId.toString() !== productId
    );
  }

  await cart.save();
  res.status(200).json(cart);
};

const removeItem = async (req, res) => {
  const userId = req.userData.id;
  const { productId } = req.body;

  const cart = await Cart.findOne({ userId });

  cart.items = cart.items.filter(
    (i) => i.productId.toString() !== productId
  );

  await cart.save();
  res.status(200).json(cart);
};

const clearCart = async (req, res) => {
  const userId = req.userData.id;

  await Cart.findOneAndDelete({ userId });
  res.status(200).json({ message: "Cart cleared" });
};

module.exports = {
  getCart,
  addToCart,
  decreaseQty,
  removeItem,
  clearCart
};
