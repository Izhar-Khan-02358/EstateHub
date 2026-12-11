const Enquiry = require("../models/Enquiry");
const Property = require("../models/Property");

// POST: Buyer sends an enquiry for a property
exports.createEnquiry = async (req, res) => {
    try {
        const { propertyId, phone, message } = req.body;

        if (!propertyId || !phone || !message) {
            return res.status(400).json({
                message: "Property, phone number, and message are required"
            });
        }

        const property = await Property.findById(propertyId);
        if (!property) {
            return res.status(404).json({
                message: "Property not found"
            });
        }

        if (!property.seller) {
            return res.status(400).json({
                message: "This listing does not have an assigned seller"
            });
        }

        const enquiry = await Enquiry.create({
            property: property._id,
            buyer: req.user.userId,
            seller: property.seller,
            phone: phone.trim(),
            message: message.trim()
        });

        const populated = await Enquiry.findById(enquiry._id)
            .populate("property", "name location price image")
            .populate("seller", "name email");

        res.status(201).json(populated);
    } catch (error) {
        const status = error.name === "CastError" ? 400 : 500;
        res.status(status).json({
            message: "Error submitting enquiry",
            error: error.message
        });
    }
};

// GET: Buyer views their sent enquiries
exports.getMyEnquiries = async (req, res) => {
    try {
        const enquiries = await Enquiry.find({ buyer: req.user.userId })
            .populate("property", "name location price image")
            .populate("seller", "name email")
            .sort({ createdAt: -1 });

        res.json(enquiries);
    } catch (error) {
        res.status(500).json({
            message: "Error fetching your enquiries",
            error: error.message
        });
    }
};

// GET: Seller views incoming enquiries for their properties
exports.getSellerEnquiries = async (req, res) => {
    try {
        const enquiries = await Enquiry.find({ seller: req.user.userId })
            .populate("property", "name location price image")
            .populate("buyer", "name email")
            .sort({ createdAt: -1 });

        res.json(enquiries);
    } catch (error) {
        res.status(500).json({
            message: "Error fetching incoming enquiries",
            error: error.message
        });
    }
};

// PATCH: Seller updates enquiry status
exports.updateEnquiryStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const allowedStatuses = ["pending", "contacted", "closed"];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid status value"
            });
        }

        const enquiry = await Enquiry.findById(req.params.id);
        if (!enquiry) {
            return res.status(404).json({
                message: "Enquiry not found"
            });
        }

        if (enquiry.seller.toString() !== req.user.userId) {
            return res.status(403).json({
                message: "Access denied. You can only manage enquiries for your own listings."
            });
        }

        enquiry.status = status;
        await enquiry.save();

        const updated = await Enquiry.findById(enquiry._id)
            .populate("property", "name location price image")
            .populate("buyer", "name email");

        res.json(updated);
    } catch (error) {
        const status = error.name === "CastError" ? 400 : 500;
        res.status(status).json({
            message: "Error updating enquiry status",
            error: error.message
        });
    }
};
