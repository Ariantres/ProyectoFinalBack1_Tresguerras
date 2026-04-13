import mongoose from "mongoose";
import ProductManager from "./managers/ProductManager.js";
import express from "express";
import { engine } from "express-handlebars";
import { Server } from "socket.io";
import http from "http";

import productsRouter from "./routes/products.router.js";
import cartsRouter from "./routes/carts.router.js";
import viewsRouter from "./routes/views.router.js";

mongoose
  .connect(
    "mongodb+srv://admin:1234@cluster0.hdyqvr8.mongodb.net/?appName=Cluster0",
  )
  .then(() => console.log("Mongo conectado"))
  .catch((err) => console.log(err));

const app = express();
const PORT = 8080;

const server = http.createServer(app);
const io = new Server(server);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Handlebars
app.engine("handlebars", engine());
app.set("view engine", "handlebars");
app.set("views", "./src/views");

// compartir socket con rutas
app.set("io", io);

app.use("/api/products", productsRouter);
app.use("/api/carts", cartsRouter);
app.use("/", viewsRouter);

io.on("connection", (socket) => {
  console.log("Cliente conectado");

  socket.on("addProduct", async (product) => {
    const manager = new ProductManager("./src/data/products.json");

    await manager.addProduct(product);

    const products = await manager.getProducts();

    io.emit("updateProducts", products);
  });
});

server.listen(PORT, () => {
  console.log(`Servidor corriendo en puerto ${PORT}`);
});
