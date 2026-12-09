require("dotenv").config();

const connectDB = require("./config/db");
const cors = require("cors");
const express = require("express");
const Property = require("./models/Property");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.send("Welcome to EstateHub Backend!");
});



app.get("/api/properties", async (req, res) => {
    try {
        const properties = await Property.find();
        res.json(properties);
    } catch (error) {
        res.status(500).json({
            message: "Error fetching properties",
            error: error.message
        });
    }
});


app.get("/api/test", (req, res) => {
    res.json({ message: "React can communicate with Express!" });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
};

startServer();