import mongoose from "mongoose";

export async function connectDB() {
  try {
    const connectionInstance = await mongoose.connect(
      "mongodb://localhost:27017/student",
    );
    console.log(
      `\n mongodb connect DB host :${connectionInstance.connection.host}}`,
    );
  } catch (error) {
    console.log("database connection error:", error);
    process.exit(1);
  }
}
