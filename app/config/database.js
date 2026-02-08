// config/database.js
import mongoose from "mongoose";

/**
 * Connect to MongoDB database
 * This function establishes connection to MongoDB using Mongoose
 */

const conectDb = async () => {
  try {
    const connect = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`Mongo DB connects SucessFully ${connect.connection.host}`);
  } catch (error) {
    console.error(`Connection failed ${error.message}`);
    process.exit(1);
  }
};

export default conectDb;
