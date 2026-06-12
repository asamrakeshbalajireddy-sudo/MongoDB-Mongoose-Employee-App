const dns = require("dns");
const mongoose = require("mongoose");

const connectDB = async () => {
    const uri = process.env.MONGO_URI;
    if (!uri) {
        console.error("MONGO_URI is not defined. Add it to your .env file.");
        process.exit(1);
    }

    const defaultDns = ["8.8.8.8", "1.1.1.1"];
    const useCustomDns = process.env.MONGO_DNS_SERVERS
        ? process.env.MONGO_DNS_SERVERS.split(",").map((s) => s.trim()).filter(Boolean)
        : defaultDns;
    const currentDns = dns.getServers();

    if (
        currentDns.length === 0 ||
        currentDns.some((server) => server === "127.0.0.1" || server === "::1")
    ) {
        dns.setServers(useCustomDns);
        console.log("MongoDB SRV lookup using DNS servers:", dns.getServers());
    }

    try {
        await mongoose.connect(uri, {
            serverSelectionTimeoutMS: 10000,
        });
        console.log("MongoDB Connected Successfully");
    } catch (error) {
        console.error("MongoDB connection failed:", error.message);
        process.exit(1);
    }
};

module.exports = connectDB;