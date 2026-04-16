import mongoose from "mongoose";
import dns from "dns";

// Fix for MongoDB Atlas SRV resolution issues (ECONNREFUSED querySrv)
// This forces Node.js to use reliable DNS servers for SRV record lookups.
if (process.env.MONGODB_CON_STRING && process.env.MONGODB_CON_STRING.startsWith('mongodb+srv')) {
    const dnsServers = ['8.8.8.8', '1.1.1.1'];
    dns.setServers(dnsServers);
    console.log(`[Database] SRV DNS resolution forced to: ${dnsServers.join(', ')}`);
}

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