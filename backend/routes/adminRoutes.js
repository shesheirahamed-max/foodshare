const express = require("express");
const auth = require("../middleware/auth");
const allowRoles = require("../middleware/role");
const {
  getDashboardStats,
  listUsers,
  updateUserStatus,
  listNgos,
  verifyNgo,
  listAllDonations,
  listAllRequests,
} = require("../controllers/adminController");

const router = express.Router();

router.use(auth, allowRoles("admin"));

router.get("/stats", getDashboardStats);
router.get("/users", listUsers);
router.patch("/users/:id/status", updateUserStatus);
router.get("/ngos", listNgos);
router.patch("/ngos/:id/verify", verifyNgo);
router.get("/donations", listAllDonations);
router.get("/requests", listAllRequests);

module.exports = router;