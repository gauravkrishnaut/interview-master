const mongoose = require("mongoose")
const { MongoMemoryServer } = require("mongodb-memory-server")

let mongoServer = null

async function connectToDB() {
    let uri = process.env.MONGO_URI || process.env.MONGODB_URI
    let usedFallback = false

    // If URI looks valid, try it first
    if (uri && (uri.startsWith("mongodb://") || uri.startsWith("mongodb+srv://"))) {
        try {
            await mongoose.connect(uri)
            console.log("Connected to Database")
            return
        } catch (err) {
            console.log("Failed to connect to MONGO_URI:", err.message)
            console.log("Falling back to in-memory MongoDB...")
        }
    }

    // Fallback to in-memory MongoDB
    try {
        mongoServer = await MongoMemoryServer.create()
        uri = mongoServer.getUri()
        console.log("In-memory MongoDB started at:", uri)
        await mongoose.connect(uri)
        console.log("Connected to in-memory Database")
    } catch (err) {
        console.log("In-memory database connection error:", err)
        throw err
    }
}

module.exports = connectToDB
