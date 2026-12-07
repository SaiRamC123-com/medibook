import mongoose from "mongoose";

const connectDB = async () => {
    try {
        const MONGOURI = process.env.MONGOURI;

        if (!MONGOURI) {
            throw new Error("MONGOURI is missing from .env file");
        }

        await mongoose.connect(MONGOURI);

        console.log("MongoDB connected successfully!");

    } catch (error) {
        console.log("MongoDB connection failed:", error);
        process.exit(1);
    }
};

export default connectDB;