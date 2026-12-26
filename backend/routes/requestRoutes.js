const express = require("express");
const auth = require("../middleware/auth");
const allowRoles = require("../middleware/role");
const {
  createRequest,
  getMyNgoRequests,
  getDonorIncomingRequests,
  updateRequestStatus,
} = require("../controllers/requestController");

const router = express.Router();

router.post("/", auth, allowRoles("ngo"), createRequest);
router.get("/ngo/mine", auth, allowRoles("ngo"), getMyNgoRequests);
router.get("/donor/incoming", auth, allowRoles("donor"), getDonorIncomingRequests);
router.patch("/:id/status", auth, allowRoles("donor", "admin"), updateRequestStatus);

module.exports = router;