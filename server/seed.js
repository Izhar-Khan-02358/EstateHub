require("dotenv").config();
const bcrypt = require("bcrypt");
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const User = require("./models/user");
const Property = require("./models/Property");

const SEED_PROPERTIES = [
    {
        name: "Skyline Crest 3BHK Residence",
        address: "Koregaon Park, Pune",
        location: { type: "Point", coordinates: [73.8937, 18.5362] },
        price: 9200000,
        type: "Flat",
        bedrooms: 3,
        bathrooms: 3,
        areaSqFt: 1680,
        description: "Sunlit corner apartment overlooking Koregaon Park greenery, featuring Italian marble flooring, modular kitchen, private balcony, and 24/7 concierge security.",
        image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80",
        images: [
            "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80",
            "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80",
            "https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1200&q=80"
        ]
    },
    {
        name: "Emerald Courtyard Villa",
        address: "Whitefield, Bengaluru",
        location: { type: "Point", coordinates: [77.7499, 12.9698] },
        price: 18500000,
        type: "House",
        bedrooms: 4,
        bathrooms: 4,
        areaSqFt: 3200,
        description: "Contemporary independent villa in Whitefield with landscaped private garden, double-height living room, solar water heating, and covered two-car garage.",
        image: "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1200&q=80",
        images: [
            "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1200&q=80",
            "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80"
        ]
    },
    {
        name: "Marine Breeze Sea-View Flat",
        address: "Bandra West, Mumbai",
        location: { type: "Point", coordinates: [72.8295, 19.0596] },
        price: 24000000,
        type: "Flat",
        bedrooms: 3,
        bathrooms: 3,
        areaSqFt: 1850,
        description: "High-floor Bandra West residence with panoramic Arabian Sea views, floor-to-ceiling soundproof glass, smart home lighting, and rooftop infinity pool access.",
        image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80",
        images: [
            "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80",
            "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80"
        ]
    },
    {
        name: "Heritage Stone Bungalow",
        address: "Vaishali Nagar, Jaipur",
        location: { type: "Point", coordinates: [75.7478, 26.9124] },
        price: 11500000,
        type: "House",
        bedrooms: 4,
        bathrooms: 3,
        areaSqFt: 2800,
        description: "Thoughtfully designed modern bungalow in Vaishali Nagar blending Rajasthani sandstone accents with spacious contemporary interiors and a serene terrace lounge.",
        image: "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1200&q=80",
        images: [
            "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1200&q=80",
            "https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1200&q=80"
        ]
    },
    {
        name: "Jubilee Hills Prime Plot",
        address: "Jubilee Hills, Hyderabad",
        location: { type: "Point", coordinates: [78.4071, 17.4326] },
        price: 14500000,
        type: "Land",
        bedrooms: 0,
        bathrooms: 0,
        areaSqFt: 4500,
        description: "Clear-title corner residential plot in a gated enclave with underground cabling, wide 40-ft paved road access, and immediate construction approval.",
        image: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80",
        images: [
            "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80"
        ]
    },
    {
        name: "Golf Course Executive Suite",
        address: "Golf Course Ext. Rd, Gurugram",
        location: { type: "Point", coordinates: [77.0815, 28.4195] },
        price: 13800000,
        type: "Flat",
        bedrooms: 3,
        bathrooms: 2,
        areaSqFt: 1950,
        description: "Move-in ready luxury apartment along Golf Course Extension Road featuring clubhouse membership, EV charging bay, and landscaped jogging trails.",
        image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80",
        images: [
            "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80",
            "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=80"
        ]
    },
    {
        name: "Sahyadri Foothills Homestead",
        address: "Mulshi, Pune",
        location: { type: "Point", coordinates: [73.5136, 18.5011] },
        price: 5800000,
        type: "Land",
        bedrooms: 0,
        bathrooms: 0,
        areaSqFt: 6000,
        description: "Scenic NA-sanctioned residential plot near Mulshi with mountain views, perimeter fencing, water connection, and peaceful weekend-home surroundings.",
        image: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80",
        images: [
            "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80"
        ]
    },
    {
        name: "Indiranagar Duplex Home",
        address: "Indiranagar, Bengaluru",
        location: { type: "Point", coordinates: [77.6412, 12.9784] },
        price: 15200000,
        type: "House",
        bedrooms: 3,
        bathrooms: 3,
        areaSqFt: 2400,
        description: "Warm timber-and-glass duplex tucked in a quiet tree-lined lane in Indiranagar, minutes from metro connectivity, cafes, and tech parks.",
        image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
        images: [
            "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
            "https://images.unsplash.com/photo-1600573472591-ee6b68d14c68?auto=format&fit=crop&w=1200&q=80"
        ]
    },
    {
        name: "Backwater Haven 2BHK Flat",
        address: "Marine Drive, Kochi",
        location: { type: "Point", coordinates: [76.2753, 9.9772] },
        price: 6400000,
        type: "Flat",
        bedrooms: 2,
        bathrooms: 2,
        areaSqFt: 1280,
        description: "Airy waterfront apartment in Marine Drive Kochi with cross-ventilated rooms, fitness studio, and serene sunset views over the backwaters.",
        image: "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1200&q=80",
        images: [
            "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1200&q=80"
        ]
    }
];

async function seed() {
    await connectDB();

    let demoSeller = await User.findOne({ email: "seller@estatehub.com" });
    if (!demoSeller) {
        const hashedPassword = await bcrypt.hash("Seller@123", 10);
        demoSeller = await User.create({
            name: "Aarav Mehta",
            email: "seller@estatehub.com",
            password: hashedPassword,
            role: "seller"
        });
        console.log("Created demo seller: seller@estatehub.com / Seller@123");
    }

    const existingBuyer = await User.findOne({ email: "buyer@estatehub.com" });
    if (!existingBuyer) {
        const hashedPassword = await bcrypt.hash("Buyer@123", 10);
        await User.create({
            name: "Priya Sharma",
            email: "buyer@estatehub.com",
            password: hashedPassword,
            role: "buyer"
        });
        console.log("Created demo buyer: buyer@estatehub.com / Buyer@123");
    }

    // Assign any legacy properties without a seller to the demo seller
    await Property.updateMany(
        { seller: { $exists: false } },
        { $set: { seller: demoSeller._id } }
    );

    let addedCount = 0;
    for (const item of SEED_PROPERTIES) {
        const exists = await Property.findOne({ name: item.name, address: item.address });
        if (!exists) {
            await Property.create({
                ...item,
                seller: demoSeller._id
            });
            addedCount += 1;
        }
    }

    console.log(`Seed complete. Added ${addedCount} new properties.`);
    await mongoose.disconnect();
}

seed().catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
});
