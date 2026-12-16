const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (err) {
    console.error(`Error connecting to MongoDB: ${err.message}`);
    console.error('Make sure MongoDB is running locally, or set MONGO_URI to an Atlas connection string in .env');
    process.exit(1);
  }
};

module.exports = connectDB;
