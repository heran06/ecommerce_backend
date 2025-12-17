const mongoose = require("mongoose")

async function connectDB() {
    try {
        await mongoose.connect(process.env.MONGO_URL);
        console.log("MongoDB connected");
    }catch(err){
        console.error("MongoDB failed to connect",err.message);
        process.exit(1);
    }
}
module.exports = connectDB;