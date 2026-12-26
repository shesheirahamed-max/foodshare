const express = require("express");
const auth = require("../middleware/auth");
const allowRoles = require("../middleware/role");
const { updatePickupStatus } = require("../controllers/pickupController");

const router = express.Router();

router.patch("/:id/status", auth, allowRoles("donor", "ngo", "admin"), updatePickupStatus);

module.exports = router;