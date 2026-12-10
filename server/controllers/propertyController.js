
const Property = require("../models/Property");

// GET: Fetch all properties
exports.getProperties = async (req, res) => {
    try {
        const properties = await Property.find();
        res.json(properties);
    } catch (error) {
        res.status(500).json({
            message: "Error fetching properties",
            error: error.message
        });
    }
};


// GET: Fetch a single property by ID
exports.getPropertyById = async (req, res) => {
    try {
        const property = await Property.findById(req.params.id);

        if (!property) {
            return res.status(404).json({
                message: "Property not found"
            });
        }

        res.json(property);

    } catch (error) {
        res.status(400).json({
            message: "Error fetching property",
            error: error.message
        });
    }
};

// POST: Create a new property
exports.createProperty = async (req, res) => {
    try {
        const newProperty = new Property(req.body);
        const savedProperty = await newProperty.save();

        res.status(201).json(savedProperty);
    } catch (error) {
        res.status(400).json({
            message: "Error adding property",
            error: error.message
        });
    }
};

// PUT: Update a property
exports.updateProperty = async (req, res) => {
    try {
        const updatedProperty = await Property.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedProperty) {
            return res.status(404).json({
                message: "Property not found"
            });
        }

        res.json(updatedProperty);
    } catch (error) {
        res.status(400).json({
            message: "Error updating property",
            error: error.message
        });
    }
};

// DELETE: Delete a property
exports.deleteProperty = async (req, res) => {
    try {
        const deletedProperty = await Property.findByIdAndDelete(
            req.params.id
        );

        if (!deletedProperty) {
            return res.status(404).json({
                message: "Property not found"
            });
        }

        res.json({
            message: "Property deleted successfully"
        });
    } catch (error) {
        res.status(400).json({
            message: "Error deleting property",
            error: error.message
        });
    }
};
