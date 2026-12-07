const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

let localMongoInstance = null;

const connectDB = async () => {
  try {
    const envUri = process.env.MONGODB_URI;
    const isPlaceholder =
      !envUri || envUri.includes('username:password@cluster0.mongodb.net');

    let connectionUri = envUri;

    if (
      process.env.USE_LOCAL_DB === 'true' ||
      process.env.USE_IN_MEMORY_DB === 'true' ||
      isPlaceholder
    ) {
      const downloadDir =
        process.env.MONGOMS_DOWNLOAD_DIR || path.join(__dirname, '..', '.mongodb-binaries');
      const dbPath = path.join(__dirname, '..', 'database');

      if (!fs.existsSync(dbPath)) {
        fs.mkdirSync(dbPath, { recursive: true });
      }

      process.env.MONGOMS_DOWNLOAD_DIR = downloadDir;
      const { MongoMemoryServer } = require('mongodb-memory-server');

      localMongoInstance = await MongoMemoryServer.create({
        instance: {
          dbName: 'smart_bus_apsrtc',
          dbPath,
          storageEngine: 'wiredTiger',
        },
        binary: {
          downloadDir,
        },
      });

      connectionUri = localMongoInstance.getUri('smart_bus_apsrtc');
      console.log(`Connected to Persistent Local MongoDB Database (${dbPath})`);
    }

    const conn = await mongoose.connect(connectionUri, {
      serverSelectionTimeoutMS: 10000,
    });

    console.log(`MongoDB Connected: ${conn.connection.host} (${conn.connection.name})`);
    return conn;
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

const disconnectDB = async () => {
  await mongoose.disconnect();
  if (localMongoInstance) {
    await localMongoInstance.stop();
  }
};

module.exports = { connectDB, disconnectDB };
