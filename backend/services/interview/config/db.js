import mongoose from "mongoose";


import dns from "node:dns";
dns.setServers(["1.1.1.1", "8.8.8.8"]);

export const connectDB=async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URL)
        console.log("Connected DB")
    } catch (error) {
        console.log("MongoDb error",error)
    }
    
}