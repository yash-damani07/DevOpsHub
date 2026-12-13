
const mongoose = require("mongoose");
const dns = require("node:dns");
const util = require("node:util");

// Configure DNS for MongoDB Atlas.
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const connectDB = async () => {
  try {
    console.log("Connecting to MongoDB Atlas...");

    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is missing from the environment variables.");
    }

    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 15000,
      connectTimeoutMS: 15000,
      socketTimeoutMS: 45000,
    });

    console.log("MongoDB connected successfully!");
  } catch (error) {
    console.error("\n========== MONGODB CONNECTION ERROR ==========");

    console.error("\nError name:", error.name);
    console.error("Error message:", error.message);
    console.error("Error code:", error.code || "Not available");

    console.error("\nComplete error details:");

    console.error(
      util.inspect(error, {
        depth: 10,
        colors: false,
        showHidden: true,
      })
    );

    if (error.reason?.servers) {
      console.error("\n========== INDIVIDUAL SERVER ERRORS ==========");

      for (const [address, server] of error.reason.servers) {
        console.error("\nServer:", address);
        console.error("Server type:", server.type);

        if (server.error) {
          console.error(
            util.inspect(server.error, {
              depth: 10,
              colors: false,
              showHidden: true,
            })
          );
        }
      }
    }

    console.error("\n==============================================");

    process.exit(1);
  }
};

module.exports = connectDB;
