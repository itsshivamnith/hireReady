import mongoose from "mongoose"


import dns from "node:dns";
dns.setServers(["1.1.1.1", "8.8.8.8"]);

export const connectDb= async()=>{
    try{
   await mongoose.connect(process.env.MONGODB_URL)
  console.log("DB Connected ")
}catch(err){
  console.error("Error connecting to MongoDB:", err)
    }
}