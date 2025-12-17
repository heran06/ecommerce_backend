require('dotenv').config();
const express = require("express");
const cors = require("cors");
const cartRouter = require("./routes/cart");
const app = express();
const productsRouter = require("./routes/products");
const authRouter = require("./routes/auth")
const ordersRouter = require("./routes/orders");
const authMiddleware = require("./middlewares/authMiddleware")
const User = require('./models/User');
const createDB = require("./config/db")
createDB();

app.use(cors());
app.use(express.json());

app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

app.get("/", (req, res) => {
  res.json({ message: "Ecommerce API is running" });
});

app.use("/products", productsRouter);
app.use("/cart", cartRouter);
app.use("/auth",authRouter);
app.use("/orders", ordersRouter);

app.get("/profile", authMiddleware, async(req,res) => {
    const user = await User.findById(req.userData.id).select('-password')
    res.status(200).json({message: "Profile",userData :user});
})

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
