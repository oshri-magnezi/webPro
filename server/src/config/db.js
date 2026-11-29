const mongoose = require('mongoose');

// Cache the connection between calls. On Vercel every request may run in a
// "warm" serverless function, so we must not open a new connection each time.
let cached = global._mongoose;
if (!cached) {
  cached = global._mongoose = { conn: null, promise: null };
}

async function connectDB() {
  if (cached.conn) return cached.conn;

  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error('MONGO_URI is missing. Add it to server/.env (local) or to the Vercel environment variables.');
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(uri, { dbName: process.env.MONGO_DB_NAME || 'webpro' })
      .then((m) => {
        console.log('DB is live');
        return m;
      })
      .catch((err) => {
        cached.promise = null; // allow retry on the next request
        throw err;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}

module.exports = connectDB;
