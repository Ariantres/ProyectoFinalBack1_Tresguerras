import Cart from "../models/Cart.js";
import { Router } from "express";

const router = Router();

router.delete("/:cid/products/:pid", async (req, res) => {
  const cart = await Cart.findById(req.params.cid).populate("products.product");

  cart.products = cart.products.filter(
    (p) => p.product._id.toString() !== req.params.pid,
  );

  await cart.save();

  res.json(cart);
});

router.put("/:cid", async (req, res) => {
  const cart = await Cart.findByIdAndUpdate(
    req.params.cid,
    { products: req.body },
    { new: true },
  );

  res.json(cart);
});

router.put("/:cid/products/:pid", async (req, res) => {
  const { quantity } = req.body;

  const cart = await Cart.findById(req.params.cid);

  const product = cart.products.find(
    (p) => p.product.toString() === req.params.pid,
  );

  if (product) product.quantity = quantity;

  await cart.save();

  res.json(cart);
});

router.delete("/:cid", async (req, res) => {
  await Cart.findByIdAndUpdate(req.params.cid, { products: [] });

  res.json({ message: "Cart emptied" });
});

router.post("/", async (req, res) => {
  const newCart = await Cart.create({ products: [] });
  res.status(201).json(newCart);
});

router.get("/:cid", async (req, res) => {
  const cart = await Cart.findById(req.params.cid).populate("products.product");

  res.json(cart);
});

router.post("/:cid/product/:pid", async (req, res) => {
  const { cid, pid } = req.params;

  const cart = await Cart.findById(cid);

  if (!cart) {
    return res.status(404).json({ error: "Cart not found" });
  }

  const productInCart = cart.products.find((p) => p.product.toString() === pid);

  if (productInCart) {
    productInCart.quantity += 1;
  } else {
    cart.products.push({ product: pid, quantity: 1 });
  }

  await cart.save();

  const updatedCart = await Cart.findById(cid).populate("products.product");

  res.json(updatedCart);
});

export default router;
