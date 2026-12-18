require('dotenv').config();

const express = require('express');
const connectDB = require('./config/db');
const productRoutes = require('./routes/productRoutes');

const { connectRedis } = require("./config/redis");

const app = express();

app.use(express.json());

// Product API routes
app.use('/api', productRoutes);

// Simple health-check route
app.get('/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Redis demo backend is running'
    });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();
        await connectRedis();
        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('Unable to start server:', error.message);
        process.exit(1);
    }
};

startServer();