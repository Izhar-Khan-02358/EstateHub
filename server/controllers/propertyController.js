
const Property = require("../models/Property");

const pickPropertyFields = (body) => {
    const allowedFields = [
        "name",
        "location",
        "price",
        "type",
        "description",
        "image",
        "images",
        "bedrooms",
        "bathrooms",
        "areaSqFt",
        "status",
        "preferredOccupants",
        "furnishing",
        "petPolicy",
        "houseNotes",
        "communityType",
        "neighbourhoodDetails"
    ];
    const updates = {};

    for (const field of allowedFields) {
        if (body[field] !== undefined) {
            updates[field] = body[field];
        }
    }

    return updates;
};

// GET: Fetch all properties (with search, filter, sort, pagination)
exports.getProperties = async (req, res) => {
    try {
        const {
            search = "",
            location = "",
            type = "",
            minPrice,
            maxPrice,
            sort = "newest",
            page = 1,
            limit = 9
        } = req.query;

        const filter = {};

        if (search.trim()) {
            const regex = new RegExp(search.trim(), "i");
            filter.$or = [{ name: regex }, { location: regex }, { description: regex }];
        }

        if (location.trim()) {
            filter.location = new RegExp(location.trim(), "i");
        }

        if (type.trim()) {
            filter.type = type.trim();
        }

        if (minPrice !== undefined && minPrice !== "") {
            const min = Number(minPrice);
            if (!Number.isNaN(min)) {
                filter.price = { ...(filter.price || {}), $gte: min };
            }
        }

        if (maxPrice !== undefined && maxPrice !== "") {
            const max = Number(maxPrice);
            if (!Number.isNaN(max)) {
                filter.price = { ...(filter.price || {}), $lte: max };
            }
        }

        const sortOptions = {
            newest: { createdAt: -1 },
            price_asc: { price: 1 },
            price_desc: { price: -1 }
        };
        const sortBy = sortOptions[sort] || sortOptions.newest;

        const pageNum = Math.max(1, parseInt(page, 10) || 1);
        const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 9));
        const skip = (pageNum - 1) * limitNum;

        const [properties, total] = await Promise.all([
            Property.find(filter)
                .populate("seller", "name email")
                .sort(sortBy)
                .skip(skip)
                .limit(limitNum),
            Property.countDocuments(filter)
        ]);

        res.json({
            properties,
            total,
            page: pageNum,
            totalPages: Math.max(1, Math.ceil(total / limitNum))
        });
    } catch (error) {
        res.status(500).json({
            message: "Error fetching properties",
            error: error.message
        });
    }
};

// GET: Fetch logged-in seller's properties
exports.getMyProperties = async (req, res) => {
    try {
        const properties = await Property.find({ seller: req.user.userId })
            .sort({ createdAt: -1 });
        res.json(properties);
    } catch (error) {
        res.status(500).json({
            message: "Error fetching your properties",
            error: error.message
        });
    }
};

// GET: Fetch a single property by ID
exports.getPropertyById = async (req, res) => {
    try {
        const property = await Property.findById(req.params.id)
            .populate("seller", "name email");

        if (!property) {
            return res.status(404).json({
                message: "Property not found"
            });
        }

        res.json(property);
    } catch (error) {
        const status = error.name === "CastError" ? 400 : 500;
        res.status(status).json({
            message: error.name === "CastError" ? "Invalid property ID" : "Error fetching property",
            error: error.message
        });
    }
};

// POST: Create a new property (Seller only)
exports.createProperty = async (req, res) => {
    try {
        const propertyData = pickPropertyFields(req.body);
        const newProperty = new Property({
            ...propertyData,
            seller: req.user.userId
        });
        const savedProperty = await newProperty.save();

        res.status(201).json(savedProperty);
    } catch (error) {
        res.status(400).json({
            message: "Error adding property",
            error: error.message
        });
    }
};

// PUT: Update a property (Owner seller only)
exports.updateProperty = async (req, res) => {
    try {
        const property = await Property.findById(req.params.id);

        if (!property) {
            return res.status(404).json({
                message: "Property not found"
            });
        }

        if (!property.seller || property.seller.toString() !== req.user.userId) {
            return res.status(403).json({
                message: "Access denied. You can only edit your own properties."
            });
        }

        const updates = pickPropertyFields(req.body);
        const updatedProperty = await Property.findByIdAndUpdate(
            req.params.id,
            updates,
            {
                new: true,
                runValidators: true
            }
        );

        res.json(updatedProperty);
    } catch (error) {
        const status = error.name === "CastError" || error.name === "ValidationError" ? 400 : 500;
        res.status(status).json({
            message: "Error updating property",
            error: error.message
        });
    }
};

// DELETE: Delete a property (Owner seller only)
exports.deleteProperty = async (req, res) => {
    try {
        const property = await Property.findById(req.params.id);

        if (!property) {
            return res.status(404).json({
                message: "Property not found"
            });
        }

        if (!property.seller || property.seller.toString() !== req.user.userId) {
            return res.status(403).json({
                message: "Access denied. You can only delete your own properties."
            });
        }

        await property.deleteOne();

        res.json({
            message: "Property deleted successfully"
        });
    } catch (error) {
        const status = error.name === "CastError" ? 400 : 500;
        res.status(status).json({
            message: "Error deleting property",
            error: error.message
        });
    }
};
