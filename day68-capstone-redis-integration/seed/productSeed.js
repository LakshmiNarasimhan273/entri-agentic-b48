require('dotenv').config();

const mongoose = require('mongoose');
const Product = require('../models/Product');

const products = [
    { name: 'iPhone 15', price: 65000, category: 'Mobile', stock: 25, brand: 'Apple' },
    { name: 'iPhone 16', price: 75000, category: 'Mobile', stock: 20, brand: 'Apple' },
    { name: 'Galaxy S24', price: 62000, category: 'Mobile', stock: 30, brand: 'Samsung' },
    { name: 'Galaxy A55', price: 28000, category: 'Mobile', stock: 40, brand: 'Samsung' },
    { name: 'OnePlus 12', price: 58000, category: 'Mobile', stock: 18, brand: 'OnePlus' },
    { name: 'OnePlus Nord 4', price: 30000, category: 'Mobile', stock: 35, brand: 'OnePlus' },
    { name: 'Redmi Note 13', price: 18000, category: 'Mobile', stock: 50, brand: 'Xiaomi' },
    { name: 'Pixel 8', price: 55000, category: 'Mobile', stock: 15, brand: 'Google' },
    { name: 'Vivo V30', price: 33000, category: 'Mobile', stock: 28, brand: 'Vivo' },
    { name: 'Nothing Phone 2', price: 42000, category: 'Mobile', stock: 22, brand: 'Nothing' },

    { name: 'MacBook Air M2', price: 85000, category: 'Laptop', stock: 12, brand: 'Apple' },
    { name: 'MacBook Pro M3', price: 160000, category: 'Laptop', stock: 8, brand: 'Apple' },
    { name: 'Dell Inspiron 15', price: 55000, category: 'Laptop', stock: 20, brand: 'Dell' },
    { name: 'Dell XPS 13', price: 110000, category: 'Laptop', stock: 10, brand: 'Dell' },
    { name: 'HP Pavilion 14', price: 62000, category: 'Laptop', stock: 16, brand: 'HP' },
    { name: 'HP Victus', price: 78000, category: 'Laptop', stock: 14, brand: 'HP' },
    { name: 'Lenovo IdeaPad Slim 5', price: 65000, category: 'Laptop', stock: 18, brand: 'Lenovo' },
    { name: 'Lenovo ThinkPad E14', price: 72000, category: 'Laptop', stock: 11, brand: 'Lenovo' },
    { name: 'Asus VivoBook 15', price: 48000, category: 'Laptop', stock: 24, brand: 'Asus' },
    { name: 'Asus ROG Strix', price: 135000, category: 'Laptop', stock: 7, brand: 'Asus' },

    { name: 'Sony WH-1000XM5', price: 28000, category: 'Headphones', stock: 25, brand: 'Sony' },
    { name: 'JBL Tune 760NC', price: 6500, category: 'Headphones', stock: 45, brand: 'JBL' },
    { name: 'Boat Rockerz 450', price: 1800, category: 'Headphones', stock: 60, brand: 'Boat' },
    { name: 'AirPods Pro 2', price: 25000, category: 'Headphones', stock: 20, brand: 'Apple' },
    { name: 'Samsung Buds 2 Pro', price: 15000, category: 'Headphones', stock: 30, brand: 'Samsung' },
    { name: 'OnePlus Buds 3', price: 5500, category: 'Headphones', stock: 40, brand: 'OnePlus' },
    { name: 'Sony WF-C700N', price: 8000, category: 'Headphones', stock: 32, brand: 'Sony' },
    { name: 'JBL Live 660NC', price: 10000, category: 'Headphones', stock: 26, brand: 'JBL' },
    { name: 'Boat Airdopes 141', price: 1300, category: 'Headphones', stock: 70, brand: 'Boat' },
    { name: 'Realme Buds Air 5', price: 3500, category: 'Headphones', stock: 38, brand: 'Realme' },

    { name: 'Apple Watch SE', price: 25000, category: 'Smartwatch', stock: 18, brand: 'Apple' },
    { name: 'Apple Watch Series 9', price: 42000, category: 'Smartwatch', stock: 12, brand: 'Apple' },
    { name: 'Samsung Galaxy Watch 6', price: 22000, category: 'Smartwatch', stock: 20, brand: 'Samsung' },
    { name: 'Samsung Galaxy Watch 5', price: 17000, category: 'Smartwatch', stock: 25, brand: 'Samsung' },
    { name: 'Noise ColorFit Pro 5', price: 4000, category: 'Smartwatch', stock: 50, brand: 'Noise' },
    { name: 'Boat Wave Sigma', price: 1800, category: 'Smartwatch', stock: 55, brand: 'Boat' },
    { name: 'Amazfit GTR 4', price: 16000, category: 'Smartwatch', stock: 16, brand: 'Amazfit' },
    { name: 'Fire-Boltt Phoenix', price: 2200, category: 'Smartwatch', stock: 45, brand: 'Fire-Boltt' },
    { name: 'Garmin Forerunner 55', price: 18000, category: 'Smartwatch', stock: 9, brand: 'Garmin' },
    { name: 'Realme Watch 3', price: 3500, category: 'Smartwatch', stock: 34, brand: 'Realme' },

    { name: 'Samsung 27 Inch Monitor', price: 15000, category: 'Monitor', stock: 15, brand: 'Samsung' },
    { name: 'LG UltraGear 24', price: 12500, category: 'Monitor', stock: 20, brand: 'LG' },
    { name: 'Dell 24 Inch Monitor', price: 11000, category: 'Monitor', stock: 18, brand: 'Dell' },
    { name: 'Acer Nitro 27', price: 19000, category: 'Monitor', stock: 12, brand: 'Acer' },
    { name: 'BenQ GW2780', price: 14000, category: 'Monitor', stock: 14, brand: 'BenQ' },
    { name: 'LG UltraWide 29', price: 24000, category: 'Monitor', stock: 8, brand: 'LG' },
    { name: 'Asus TUF Gaming 24', price: 16000, category: 'Monitor', stock: 10, brand: 'Asus' },
    { name: 'MSI Pro MP243', price: 9000, category: 'Monitor', stock: 22, brand: 'MSI' },
    { name: 'ViewSonic VA2432', price: 8500, category: 'Monitor', stock: 17, brand: 'ViewSonic' },
    { name: 'AOC Gaming 24G2', price: 13500, category: 'Monitor', stock: 11, brand: 'AOC' }
];

const seedProducts = async () => {
    try {
        if (!process.env.MONGO_URI) {
            throw new Error('MONGO_URI is missing. Add it to your .env file.');
        }

        await mongoose.connect(process.env.MONGO_URI);

        // Insert the 50 predefined products into MongoDB.
        // This script appends records; it does not clear existing products.
        const insertedProducts = await Product.insertMany(products);

        console.log(`${insertedProducts.length} products inserted successfully.`);
    } catch (error) {
        console.error('Product seeding failed:', error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

seedProducts();