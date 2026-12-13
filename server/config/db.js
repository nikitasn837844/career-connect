import mongoose from 'mongoose';
import dns from 'dns';

/**
 * Connects to MongoDB Atlas / Local MongoDB instance using Mongoose.
 * Falls back to public DNS (8.8.8.8 / 1.1.1.1) if local DNS refuses SRV lookups.
 */
const connectDB = async () => {
  const mongoURI = process.env.MONGO_URI;

  if (!mongoURI) {
    console.warn('⚠️  WARNING: MONGO_URI is not defined in server/.env file.');
    console.warn('⚠️  Please add your MongoDB Atlas connection string to proceed.');
    return null;
  }

  const attemptConnect = () =>
    mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 5000, // Timeout after 5 seconds instead of hanging
    });

  try {
    let conn;
    try {
      conn = await attemptConnect();
    } catch (firstErr) {
      // Some Windows/router DNS resolvers refuse SRV queries needed by mongodb+srv://
      const isSrvError =
        mongoURI.startsWith('mongodb+srv://') &&
        firstErr?.message?.includes('querySrv');

      if (!isSrvError) {
        throw firstErr;
      }

      console.warn('⚠️  Local DNS refused MongoDB SRV lookup; retrying with 8.8.8.8 / 1.1.1.1...');
      dns.setServers(['8.8.8.8', '1.1.1.1']);
      conn = await attemptConnect();
    }

    console.log(`=========================================`);
    console.log(`🍃 MongoDB Connected Successfully!`);
    console.log(`📍 Host: ${conn.connection.host}`);
    console.log(`📦 Database: ${conn.connection.name}`);
    console.log(`=========================================`);

    // Handle database disconnection events after initial connection
    mongoose.connection.on('disconnected', () => {
      console.warn('⚠️  MongoDB connection lost. Reconnecting...');
    });

    mongoose.connection.on('error', (err) => {
      console.error('❌ MongoDB runtime error:', err.message);
    });

    return conn;
  } catch (error) {
    console.error('=========================================');
    console.error('❌ MongoDB Connection Error:');
    console.error(error.message);
    console.error('💡 Tip: Verify your MongoDB Atlas connection string, IP Whitelist (0.0.0.0/0), and username/password.');
    console.error('=========================================');
    return null;
  }
};

export default connectDB;

