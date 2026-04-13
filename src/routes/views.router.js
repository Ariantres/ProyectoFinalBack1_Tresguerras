import { Router } from "express";
import ProductManager from "../managers/ProductManager.js";
import Product from "../models/Product.js";
import Cart from "../models/Cart.js";

const router = Router();
const manager = new ProductManager("./src/data/products.json");

router.get("/", async (req, res) => {
  const products = await manager.getProducts();
  res.render("home", { products });
});

router.get("/realtimeproducts", async (req, res) => {
  const products = await manager.getProducts();
  res.render("realTimeProducts", { products });
});

router.get("/carts/:cid", async (req, res) => {
  const cart = await Cart.findById(req.params.cid).populate("products.product");

  res.render("cart", { cart });
});

router.get("/products", async (req, res) => {
  const { page = 1 } = req.query;

  const result = await Product.paginate(
    {},
    {
      page: Number(page),
      limit: 5,
    },
  );

  res.render("products", {
    products: result.docs,
    prevLink: result.hasPrevPage ? `/products?page=${result.prevPage}` : null,
    nextLink: result.hasNextPage ? `/products?page=${result.nextPage}` : null,
  });
});

export default router;
