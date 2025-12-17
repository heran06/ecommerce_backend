const express = require("express");
const Product = require("../models/Product");

const router = express.Router();

router.get("/", async (req, res) => {
        const products = await Product.find();
        if (products) {
            res.status(200).json(products);
        } else {
            res.status(404).json({ error: "Products not found" });
        }
    
});

router.post("/", async (req, res) => {
  try {
    const { name, price, image } = req.body;

    const lastProduct = await Product.findOne().sort({ id: -1 });

    const newId = lastProduct ? lastProduct.id + 1 : 1;

    const product = await Product.create({
      id: newId,
      name,
      price,
      image
    });

    res.status(201).json(product);
  } catch (err) {
    console.error("Error creating product:", err);
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
