const express = require("express");
const ProductController = require("../controllers/productController");
const isAuthenticated = require("../utils/isAuthenticated");
const functions = require('../utils/functions')

const router = express.Router();
const productController = new ProductController();

router.post("/", isAuthenticated, productController.createProduct);
router.post("/buy", isAuthenticated, productController.createOrder);
router.get("/", isAuthenticated, productController.getProducts);

router.get("/one-second", async (req, res) => {
    functions.sleep(1000);
    res.send("Response sent with a delay of 1 second")
})

router.get("/two-seconds", async (req, res) => {
    functions.sleep(2000);
    res.send("Response sent with a delay of 2 seconds")
})

router.get("/three-seconds", async (req, res) => {
    functions.sleep(3000);
    res.send("Response sent with a delay of 3 seconds")
})


module.exports = router;
