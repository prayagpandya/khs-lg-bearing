import mongoose from 'mongoose';

let isConnected = false;

export async function connectDB() {
  if (isConnected && mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is not defined in .env');
  }

  await mongoose.connect(uri, {
    dbName: 'khs_lg_db'
  });

  isConnected = true;
  console.log('Connected to MongoDB Atlas (khs_lg_db)');
  return mongoose.connection;
}
