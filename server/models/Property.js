
const mongoose = require("mongoose");

const propertySchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    address: {
        type: String,
        required: true,
        trim: true
    },
    location: {
        type: {
            type: String,
            enum: ["Point"],
            default: "Point"
        },
        coordinates: {
            type: [Number],
            required: true,
            validate: {
                validator: (coords) =>
                    Array.isArray(coords) &&
                    coords.length === 2 &&
                    Number.isFinite(coords[0]) &&
                    Number.isFinite(coords[1]) &&
                    coords[0] >= -180 &&
                    coords[0] <= 180 &&
                    coords[1] >= -90 &&
                    coords[1] <= 90,
                message: "Coordinates must be [longitude, latitude] within valid ranges"
            }
        }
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
        enum: ["Anyone", "Families", "Bachelors", "Working Professionals", "Students", "Seniors"],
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
    sellerPhone: {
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

propertySchema.index({ location: "2dsphere" });

module.exports = mongoose.model("Property", propertySchema);
