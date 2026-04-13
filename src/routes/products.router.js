import Product from "../models/Product.js";
import { Router } from "express";

const router = Router();

router.get("/", async (req, res) => {
  const { limit = 10, page = 1, sort, query } = req.query;

  const filter = query
    ? {
        $or: [{ category: query }, { status: query === "true" }],
      }
    : {};

  const options = {
    limit: Number(limit),
    page: Number(page),
    sort: sort ? { price: sort === "asc" ? 1 : -1 } : {},
  };

  const result = await Product.paginate(filter, options);

  res.json({
    status: "success",
    payload: result.docs,
    totalPages: result.totalPages,
    prevPage: result.prevPage,
    nextPage: result.nextPage,
    page: result.page,
    hasPrevPage: result.hasPrevPage,
    hasNextPage: result.hasNextPage,
    prevLink: result.hasPrevPage ? `?page=${result.prevPage}` : null,
    nextLink: result.hasNextPage ? `?page=${result.nextPage}` : null,
  });
});

router.post("/", async (req, res) => {
  const product = await Product.create(req.body);

  res.status(201).json(product);
});

router.put("/:pid", async (req, res) => {
  const updated = await manager.updateProduct(req.params.pid, req.body);
  if (!updated) return res.status(404).json({ error: "Not found" });
  res.json(updated);
});

router.delete("/:pid", async (req, res) => {
  await manager.deleteProduct(req.params.pid);

  const products = await manager.getProducts();
  const io = req.app.get("io");
  io.emit("updateProducts", products);

  res.json({ message: "Deleted" });
});

export default router;
