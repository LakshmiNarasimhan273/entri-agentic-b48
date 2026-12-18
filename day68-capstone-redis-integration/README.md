# Redis Demo Backend (Before Redis)

A small backend-only Node.js + Express + MongoDB application prepared for a live Redis caching lesson.

The project intentionally does **not** include Redis yet. Learners can first run the GET API, observe the baseline response time, and then add Redis during the session.

## Requirements

- Node.js (LTS recommended)
- MongoDB local instance or MongoDB Atlas database
- Postman or Thunder Client

## 1. Install dependencies

```bash
npm install
```

## 2. Configure environment variables

Copy `.env.example` to `.env` and update `MONGO_URI`.

Example local MongoDB URI:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/redis_demo
```

Do not commit `.env` or share database credentials.

## 3. Insert the 50 sample products

Run this command once:

```bash
npm run seed
```

The script uses `Product.insertMany()` to insert 50 predefined product records. It appends records and does not delete existing records. If you run it more than once, duplicate products will be inserted.

## 4. Start the backend

```bash
npm start
```

Server:

```text
http://localhost:5000
```

Health check:

```http
GET http://localhost:5000/health
```

Products API:

```http
GET http://localhost:5000/api/products
```

## 5. Observe the baseline response

Send the products GET request several times in Postman or Thunder Client.

The response includes:

- `source`: MongoDB
- `cacheStatus`: NOT_ENABLED
- `responseTime`: measured service execution time on the server
- `count`: number of products returned
- `data`: product records

The timer measures the service call on the server. It does not include the full network round trip shown by Postman.

## 6. Where to add Redis during the lesson

Open:

```text
services/productService.js
```

The file contains a clearly marked `REDIS IMPLEMENTATION POINT` comment.

During the Redis lesson:

1. Create a Redis Cloud database and obtain its connection URL.
2. Install the Node.js Redis client: `npm install redis`.
3. Add Redis configuration under `config/redis.js`.
4. Connect the Redis client during application startup in `app.js`.
5. Update `getAllProducts()` in `services/productService.js`:
   - Check the `products:all` key.
   - Return parsed cached data on a cache HIT.
   - On a cache MISS, query MongoDB.
   - Store the result in Redis with a TTL (for example, 60 seconds).
6. Keep the route unchanged. Update the service return value and controller only if you want to expose cache status in the API response.

## Project architecture

```text
redis-demo/
├── config/
│   └── db.js
├── controllers/
│   └── productController.js
├── models/
│   └── Product.js
├── routes/
│   └── productRoutes.js
├── seed/
│   └── productSeed.js
├── services/
│   └── productService.js
├── .env.example
├── .gitignore
├── app.js
└── package.json
```

## Teaching note

Use the same endpoint before and after Redis:

```http
GET http://localhost:5000/api/products
```

Compare repeated requests using the same dataset and the same server-side timing boundaries. The first Redis request is normally a cache MISS; subsequent requests within the TTL should be cache HITs.

Redis is an additional caching layer, not a replacement for MongoDB.
