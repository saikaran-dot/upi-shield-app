const mongoose = require('mongoose');

let usingMongo = false;

async function connectDB() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/upi_shield';
  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 2500,
      connectTimeoutMS: 2500,
    });
    usingMongo = true;
    console.log(`[DB] Connected to MongoDB: ${mongoose.connection.host}/${mongoose.connection.name}`);
  } catch (err) {
    usingMongo = false;
    console.warn(`[DB] MongoDB not reachable (${err.message}).`);
    console.warn('[DB] Running with persisted local JSON store (server/data/local-store.json).');
    console.warn('[DB] Set MONGODB_URI in server/.env to use a live MongoDB / Atlas database.');
  }
  return usingMongo;
}

function isMongoConnected() {
  return usingMongo && mongoose.connection.readyState === 1;
}

module.exports = { connectDB, isMongoConnected };
