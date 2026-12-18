const Product = require('../models/Product');
const {redisClient} = require("../config/redis");
// This is the service layer: database/business logic belongs here.
// REDIS IMPLEMENTATION POINT:
// In the Redis lesson, add the Redis client import here.
// 1. Check Redis for the key "products:all" before querying MongoDB.
// 2. If a cached value exists (cache HIT), parse it and return it.
// 3. If no cached value exists (cache MISS), fetch products from MongoDB.
// 4. Save the fetched products in Redis with a TTL (for example, 60 seconds).
// 5. Return the products and cache metadata (source/cacheStatus) to the controller.
//
// For now, this function always reads from MongoDB so learners can measure
// the baseline response time before Redis is introduced.
const getAllProducts = async () => {

    const cacheKey = "products:all";

    // Step1: Check whether products exists in redis
    const cachedProducts = await redisClient.get(cacheKey);

    // Step2: If data exists, return it.
    if(cachedProducts){
        console.log("Redis HIT");

        return{
            products: JSON.parse(cachedProducts),
            source: "Redis",
            cacheStatus: "HIT"
        }
    };

    console.log("Redis Cache Miss");

    // Step3: Get all the products from database
    const products = await Product.find().lean();

    // Step4: Store products in Redis
    await redisClient.setEx(
        cacheKey, 60, JSON.stringify(products)
    )

    return {
        products,
        source: 'MongoDB',
        cacheStatus: 'MISS'
    };
};

module.exports = {
    getAllProducts
};