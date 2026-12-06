const path = require("node:path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const PORT = process.env.PORT || 5000;

// Fail loudly if required environment variables are missing
const requiredEnvVars = ["MONGO_URI", "JWT_SECRET"];

const missing = requiredEnvVars.filter(
  (key) => !process.env[key]
);

if (missing.length > 0) {
  console.error(
    `Missing required environment variables: ${missing.join(", ")}`
  );

  console.error(
    "Copy .env.example to .env and fill in real values."
  );

  process.exit(1);
}

const app = require("./app");
const connectDB = require("./config/db");

async function start() {
  try {
    // Connect to MongoDB first
    await connectDB();

    // Start Express server
    const server = app.listen(PORT, () => {
      console.log(
        `Server running in ${
          process.env.NODE_ENV || "development"
        } mode on port ${PORT}`
      );
    });

    // Handle unhandled promise rejections
    process.on("unhandledRejection", (err) => {
      console.error("Unhandled Rejection:", err.message);

      server.close(() => {
        process.exit(1);
      });
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
}

start();