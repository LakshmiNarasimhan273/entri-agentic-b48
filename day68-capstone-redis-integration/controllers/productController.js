const productService = require('../services/productService');

const getProducts = async (req, res) => {
    // Measure the service execution time on the server.
    // This excludes the network time between Postman and the server.
    const start = performance.now();

    try {
        const result = await productService.getAllProducts();
        const end = performance.now();

        res.status(200).json({
            success: true,
            source: result.source,
            cacheStatus: result.cacheStatus,
            responseTime: `${(end - start).toFixed(2)} ms`,
            count: result.products.length,
            data: result.products
        });
    } catch (error) {
        console.error('Error fetching products:', error.message);

        res.status(500).json({
            success: false,
            message: 'Unable to fetch products'
        });
    }
};

module.exports = {
    getProducts
};