
const express = require("express");
const router = express.Router();

const {
    getProperties,
    getNearbyProperties,
    getMyProperties,
    getPropertyById,
    createProperty,
    updateProperty,
    deleteProperty
} = require("../controllers/propertyController");
const { authMiddleware, authorizeRoles } = require("../middleware/authMiddleware");

// GET: Fetch all properties (Public)
router.get("/", getProperties);

// GET: Geospatial nearby search (Public — must come before /:id)
router.get("/nearby", getNearbyProperties);

// GET: Fetch logged-in seller's properties (Seller only — must come before /:id)
router.get("/my", authMiddleware, authorizeRoles("seller"), getMyProperties);

// GET: Fetch a single property (Public)
router.get("/:id", getPropertyById);

// POST: Create a new property (Authenticated Sellers only)
router.post("/", authMiddleware, authorizeRoles("seller"), createProperty);

// PUT: Update a property using its ID (Authenticated Owner Seller only)
router.put("/:id", authMiddleware, authorizeRoles("seller"), updateProperty);

// DELETE: Delete a property using its ID (Authenticated Owner Seller only)
router.delete("/:id", authMiddleware, authorizeRoles("seller"), deleteProperty);

module.exports = router;
