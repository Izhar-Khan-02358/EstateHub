
const mongoose = require("mongoose");

const propertySchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    location: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true
    },
    type: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    image: {
        type: String,
        required: true
    },
    images: {
        type: [String],
        default: []
    },
    bedrooms: {
        type: Number,
        default: 0,
        min: 0
    },
    bathrooms: {
        type: Number,
        default: 0,
        min: 0
    },
    areaSqFt: {
        type: Number,
        default: 0,
        min: 0
    },
    status: {
        type: String,
        enum: ["available", "sold"],
        default: "available"
    },
    preferredOccupants: {
        type: String,
        enum: ["Anyone", "Families", "Working Professionals", "Students", "Seniors"],
        default: "Anyone"
    },
    furnishing: {
        type: String,
        enum: ["Unfurnished", "Semi-Furnished", "Furnished"],
        default: "Unfurnished"
    },
    petPolicy: {
        type: String,
        enum: ["Pets Allowed", "No Pets"],
        default: "No Pets"
    },
    houseNotes: {
        type: String,
        default: "",
        trim: true
    },
    communityType: {
        type: String,
        enum: ["Gated Society", "Apartment Complex", "Quiet Residential Lane", "Township", "Mixed-Use Area"],
        default: "Gated Society"
    },
    neighbourhoodDetails: {
        type: String,
        default: "",
        trim: true
    },
    seller: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    }
}, { timestamps: true });

module.exports = mongoose.model("Property", propertySchema);
