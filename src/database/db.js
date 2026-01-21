import mongoose from "mongoose";

const MONGODB_CON_STRING = process.env.MONGODB_CON_STRING

// console.log(MONGODB_CON_STRING)

const connectToDB = async () => {
    try {
        await mongoose.connect(MONGODB_CON_STRING)
        console.log("MongoDB connected successfully")
    } catch (error) {
        console.log("MonogoDB connection failed", error)
        process.exit(1)
    }
}

export default connectToDB