require("dotenv").config();

const connectDB = require("./config/db");
const cors = require("cors");
const express = require("express");
const propertyRoutes = require("./routes/propertyRoutes");
const authRoutes = require("./routes/authRoutes");
const favouriteRoutes = require("./routes/favouriteRoutes");
const enquiryRoutes = require("./routes/enquiryRoutes");
const { securityHeaders, createRateLimiter } = require("./middleware/securityMiddleware");

const app = express();
app.disable("x-powered-by");

// Middleware
app.use(securityHeaders);
app.use(cors({ origin: process.env.CLIENT_URL || "*" }));
app.use(express.json({ limit: "1mb" }));

const authLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, max: 50 });

// Routes
app.use("/api/properties", propertyRoutes);
app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/favourites", favouriteRoutes);
app.use("/api/enquiries", enquiryRoutes);
// Home route
app.get("/", (req, res) => {
    res.send("Welcome to EstateHub Backend!");
});

// Test route
app.get("/api/test", (req, res) => {
    res.json({
        message: "React can communicate with Express!"
    });
});

// 404 handler for unknown API routes
app.use("/api", (req, res) => {
    res.status(404).json({ message: "API route not found" });
});

// Centralized error handler
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
    console.error("Unhandled server error:", err);
    res.status(err.status || 500).json({
        message: err.message || "Internal server error"
    });
});

// Server configuration
const PORT = process.env.PORT || 5000;

// Connect database and start server
const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
};

startServer();