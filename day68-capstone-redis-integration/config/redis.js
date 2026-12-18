const redis = require("redis");

const redisClient = redis.createClient({
    url: process.env.REDIS_URL
});

// on -> it always track the error while establish the connection
redisClient.on('error', (error) => {
    console.log(error);
});

// positive -> connection is successful, we get the response from here.
const connectRedis = async () => {
    await redisClient.connect();
    console.log("Redis Connection Established");
};

module.exports = {redisClient, connectRedis};