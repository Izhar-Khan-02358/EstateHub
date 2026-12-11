const User = require("../models/user");
const Property = require("../models/Property");

// GET: Fetch buyer's favourite properties
exports.getFavourites = async (req, res) => {
    try {
        const user = await User.findById(req.user.userId).populate({
            path: "favourites",
            populate: { path: "seller", select: "name email" }
        });

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        res.json(user.favourites || []);
    } catch (error) {
        res.status(500).json({
            message: "Error fetching favourites",
            error: error.message
        });
    }
};

// POST: Toggle a property in buyer's favourites
exports.toggleFavourite = async (req, res) => {
    try {
        const { propertyId } = req.params;
        const property = await Property.findById(propertyId);

        if (!property) {
            return res.status(404).json({ message: "Property not found" });
        }

        const user = await User.findById(req.user.userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const alreadySaved = user.favourites.some(
            (favId) => favId.toString() === propertyId
        );

        if (alreadySaved) {
            user.favourites = user.favourites.filter(
                (favId) => favId.toString() !== propertyId
            );
        } else {
            user.favourites.push(propertyId);
        }

        await user.save();

        res.json({
            saved: !alreadySaved,
            favourites: user.favourites,
            message: alreadySaved ? "Removed from favourites" : "Saved to favourites"
        });
    } catch (error) {
        const status = error.name === "CastError" ? 400 : 500;
        res.status(status).json({
            message: "Error updating favourites",
            error: error.message
        });
    }
};

// DELETE: Remove a property from buyer's favourites
exports.removeFavourite = async (req, res) => {
    try {
        const { propertyId } = req.params;
        const user = await User.findById(req.user.userId);

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        user.favourites = user.favourites.filter(
            (favId) => favId.toString() !== propertyId
        );
        await user.save();

        res.json({
            message: "Removed from favourites",
            favourites: user.favourites
        });
    } catch (error) {
        res.status(500).json({
            message: "Error removing favourite",
            error: error.message
        });
    }
};
