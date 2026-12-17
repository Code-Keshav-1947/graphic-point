import mongoose from "mongoose";

type ConnectionState = number;

const connection: { isConnected?: ConnectionState } = {};

const connectDB = async (): Promise<void> => {
  if (connection.isConnected) {
    return;
  }
  try {
    const db = await mongoose.connect(process.env.MONGODB_URI as string);
    connection.isConnected = db.connections[0].readyState;
    console.log("MongoDB connected");
  } catch (error) {
    console.error("MongoDB connection error:", error);
    process.exit(1);
  }
};

export default connectDB;
