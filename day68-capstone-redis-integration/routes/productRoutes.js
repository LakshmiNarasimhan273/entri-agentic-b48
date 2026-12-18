const express = require('express');
const productController = require('../controllers/productController');

const router = express.Router();

// GET all products
// Redis will be introduced later in the service layer;
// this route and controller can remain almost unchanged.
router.get('/products', productController.getProducts);

module.exports = router;