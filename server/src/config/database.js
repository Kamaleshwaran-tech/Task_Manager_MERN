import mongoose from "mongoose";

async function connectDatabase() {
  const uri = process.env.MONGODB_URI;
  const jwtSecret = process.env.JWT_SECRET;

  if (!uri || uri.includes("<username>") || uri.includes("<password>")) {
    throw new Error("Set a valid MONGODB_URI in server/.env before starting the API.");
  }
  if (!jwtSecret || jwtSecret.length < 32) {
    throw new Error("Set a JWT_SECRET of at least 32 characters in server/.env.");
  }

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000,
  });

  console.log("Connected to MongoDB.");
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
}

export default connectDatabase;
