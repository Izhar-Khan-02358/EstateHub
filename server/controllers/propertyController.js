
const Property = require("../models/Property");

const ALLOWED_PROPERTY_TYPES = ["House", "Flat", "Land"];
const ALLOWED_OCCUPANTS = [
    "Anyone",
    "Families",
    "Bachelors",
    "Working Professionals",
    "Students",
    "Seniors"
];
const MAX_RADIUS_KM = 100;

const pickPropertyFields = (body) => {
    const allowedFields = [
        "name",
        "address",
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
        "neighbourhoodDetails",
        "sellerPhone"
    ];
    const updates = {};

    for (const field of allowedFields) {
        if (body[field] !== undefined) {
            updates[field] = body[field];
        }
    }

    if (
        !updates.location &&
        body.longitude !== undefined &&
        body.latitude !== undefined
    ) {
        const lng = Number(body.longitude);
        const lat = Number(body.latitude);
        if (Number.isFinite(lng) && Number.isFinite(lat)) {
            updates.location = {
                type: "Point",
                coordinates: [lng, lat]
            };
        }
    }

    return updates;
};

const validateNearbyQuery = (query) => {
    const {
        longitude,
        latitude,
        radius = "5",
        type = "",
        preferredOccupants = "",
        minPrice,
        maxPrice,
        sort = "nearest"
    } = query;

    if (longitude === undefined || latitude === undefined || longitude === "" || latitude === "") {
        return { error: "Both longitude and latitude are required." };
    }

    const lng = Number(longitude);
    const lat = Number(latitude);

    if (!Number.isFinite(lng) || lng < -180 || lng > 180) {
        return { error: "Invalid longitude. Must be a number between -180 and 180." };
    }

    if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
        return { error: "Invalid latitude. Must be a number between -90 and 90." };
    }

    const radiusKm = Number(radius);
    if (!Number.isFinite(radiusKm) || radiusKm <= 0) {
        return { error: "Radius must be a positive number in kilometers." };
    }

    if (radiusKm > MAX_RADIUS_KM) {
        return { error: `Radius cannot exceed ${MAX_RADIUS_KM} km.` };
    }

    if (type && !ALLOWED_PROPERTY_TYPES.includes(type)) {
        return { error: `Invalid property type. Allowed: ${ALLOWED_PROPERTY_TYPES.join(", ")}.` };
    }

    if (preferredOccupants && !ALLOWED_OCCUPANTS.includes(preferredOccupants)) {
        return { error: `Invalid occupancy preference. Allowed: ${ALLOWED_OCCUPANTS.join(", ")}.` };
    }

    let minPriceNum;
    let maxPriceNum;

    if (minPrice !== undefined && minPrice !== "") {
        minPriceNum = Number(minPrice);
        if (!Number.isFinite(minPriceNum) || minPriceNum < 0) {
            return { error: "minPrice must be a non-negative number." };
        }
    }

    if (maxPrice !== undefined && maxPrice !== "") {
        maxPriceNum = Number(maxPrice);
        if (!Number.isFinite(maxPriceNum) || maxPriceNum < 0) {
            return { error: "maxPrice must be a non-negative number." };
        }
    }

    if (minPriceNum !== undefined && maxPriceNum !== undefined && minPriceNum > maxPriceNum) {
        return { error: "minPrice cannot be greater than maxPrice." };
    }

    const allowedSorts = ["nearest", "price_asc", "price_desc"];
    const normalizedSort = allowedSorts.includes(sort) ? sort : "nearest";

    return {
        lng,
        lat,
        radiusKm,
        radiusMeters: radiusKm * 1000,
        type,
        preferredOccupants,
        minPriceNum,
        maxPriceNum,
        sort: normalizedSort
    };
};

exports.validateNearbyQuery = validateNearbyQuery;

// GET: Fetch all properties (with search, filter, sort, pagination)
exports.getProperties = async (req, res) => {
    try {
        const {
            search = "",
            location = "",
            type = "",
            preferredOccupants = "",
            minPrice,
            maxPrice,
            sort = "newest",
            page = 1,
            limit = 9
        } = req.query;

        const filter = {};
        const andConditions = [];

        if (search.trim()) {
            const regex = new RegExp(search.trim(), "i");
            andConditions.push({
                $or: [{ name: regex }, { address: regex }, { description: regex }]
            });
        }

        if (location.trim()) {
            filter.address = new RegExp(location.trim(), "i");
        }

        if (type.trim()) {
            filter.type = type.trim();
        }

        if (preferredOccupants.trim() && preferredOccupants.trim() !== "Anyone") {
            andConditions.push({
                $or: [
                    { preferredOccupants: preferredOccupants.trim() },
                    { preferredOccupants: "Anyone" },
                    { preferredOccupants: { $exists: false } }
                ]
            });
        }

        if (andConditions.length > 0) {
            filter.$and = andConditions;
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
                .populate("seller", "name email phone")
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

// GET: Geospatial nearby property search using MongoDB $geoNear
exports.getNearbyProperties = async (req, res) => {
    try {
        const parsed = validateNearbyQuery(req.query);
        if (parsed.error) {
            return res.status(400).json({
                success: false,
                message: parsed.error
            });
        }

        const { lng, lat, radiusMeters, type, preferredOccupants, minPriceNum, maxPriceNum, sort } = parsed;

        const matchQuery = {
            "location.type": "Point",
            "location.coordinates": { $exists: true, $type: "array" }
        };

        if (type) {
            matchQuery.type = type;
        }

        if (preferredOccupants && preferredOccupants !== "Anyone") {
            matchQuery.$or = [
                { preferredOccupants },
                { preferredOccupants: "Anyone" },
                { preferredOccupants: { $exists: false } }
            ];
        }

        if (minPriceNum !== undefined || maxPriceNum !== undefined) {
            matchQuery.price = {};
            if (minPriceNum !== undefined) matchQuery.price.$gte = minPriceNum;
            if (maxPriceNum !== undefined) matchQuery.price.$lte = maxPriceNum;
        }

        const sortStage =
            sort === "price_asc"
                ? { price: 1, distance: 1 }
                : sort === "price_desc"
                    ? { price: -1, distance: 1 }
                    : { distance: 1 };

        const pipeline = [
            {
                $geoNear: {
                    near: { type: "Point", coordinates: [lng, lat] },
                    distanceField: "distanceMeters",
                    maxDistance: radiusMeters,
                    spherical: true,
                    query: matchQuery
                }
            },
            {
                $addFields: {
                    distance: { $round: [{ $divide: ["$distanceMeters", 1000] }, 2] }
                }
            },
            {
                $sort: sortStage
            },
            {
                $project: {
                    distanceMeters: 0,
                    __v: 0
                }
            }
        ];

        const properties = await Property.aggregate(pipeline);

        res.json({
            success: true,
            count: properties.length,
            properties
        });
    } catch {
        res.status(500).json({
            success: false,
            message: "Unable to perform nearby property search right now."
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
            .populate("seller", "name email phone");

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
