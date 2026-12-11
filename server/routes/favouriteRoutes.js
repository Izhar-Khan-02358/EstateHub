const express = require("express");
const router = express.Router();

const {
    getFavourites,
    toggleFavourite,
    removeFavourite
} = require("../controllers/favouriteController");
const { authMiddleware, authorizeRoles } = require("../middleware/authMiddleware");

router.use(authMiddleware, authorizeRoles("buyer"));

router.get("/", getFavourites);
router.post("/:propertyId", toggleFavourite);
router.delete("/:propertyId", removeFavourite);

module.exports = router;
