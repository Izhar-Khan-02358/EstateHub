
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    phone: {
        type: String,
        default: "",
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: true
    },
    role: {
        type: String,
        enum: ["seller", "buyer"],
        required: true
    },
    favourites: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Property"
    }]
}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);
