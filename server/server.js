require("dotenv").config();

const connectDB = require("./config/db");
const cors = require("cors");
const express = require("express");
const propertyRoutes = require("./routes/propertyRoutes");
const authRoutes = require("./routes/authRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Property routes
app.use("/api/properties", propertyRoutes);
app.use("/api/auth", authRoutes);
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