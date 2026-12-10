
const express = require("express");
const router = express.Router();

const {
    getProperties,
    getPropertyById,
    createProperty,
    updateProperty,
    deleteProperty
} = require("../controllers/propertyController");

// GET: Fetch all properties
router.get("/", getProperties);

router.get("/:id", getPropertyById);

// POST: Create a new property
router.post("/", createProperty);

// PUT: Update a property using its ID
router.put("/:id", updateProperty);

// DELETE: Delete a property using its ID
router.delete("/:id", deleteProperty);

module.exports = router;
