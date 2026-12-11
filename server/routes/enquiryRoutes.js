const express = require("express");
const router = express.Router();

const {
    createEnquiry,
    getMyEnquiries,
    getSellerEnquiries,
    updateEnquiryStatus
} = require("../controllers/enquiryController");
const { authMiddleware, authorizeRoles } = require("../middleware/authMiddleware");

router.post("/", authMiddleware, authorizeRoles("buyer"), createEnquiry);
router.get("/my", authMiddleware, authorizeRoles("buyer"), getMyEnquiries);
router.get("/seller", authMiddleware, authorizeRoles("seller"), getSellerEnquiries);
router.patch("/:id/status", authMiddleware, authorizeRoles("seller"), updateEnquiryStatus);

module.exports = router;
