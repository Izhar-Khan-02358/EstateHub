require("dotenv").config();

const connectDB = require("./config/db");
const cors = require("cors");
const express = require("express");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.send("Welcome to EstateHub Backend!");
});



app.get("/api/properties", (req, res) => {
    res.json([
        {
            id: 1,
            name: "Beautiful Family House",
            location: "Pune",
            price: "8500000",
            type: "House",
            description: "A spacious family house featuring modern interiors, comfortable bedrooms, a beautiful garden and a private swimming pool. Ideal for families looking for a peaceful living environment.",
            image: "https://images.unsplash.com/photo-1564013799919-ab600027ffc6"
        },
        {
            id: 2,
            name: "Modern Apartment",
            location: "Mumbai",
            price: "6500000",
            type: "Flat",
            description: "A premium modern apartment with stylish interiors, spacious rooms, large windows and excellent amenities. Located in a well-connected area, making it suitable for comfortable urban living.",
            image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9"
        },
        {
            id: 3,
            name: "Residential Plot",
            location: "Jaipur",
            price: "3000000",
            type: "Land",
            description: "A well-located residential plot offering an excellent opportunity to build your dream home. Suitable for residential construction with convenient access to nearby facilities.",
            image: "https://images.unsplash.com/photo-1500382017468-9049fed747ef"
        }
    ]);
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