const express = require("express");
const auth = require("../middleware/auth");
const allowRoles = require("../middleware/role");
const {
  listDonations,
  getDonationById,
  getMyDonations,
  createDonation,
  updateDonation,
  deleteDonation,
} = require("../controllers/donationController");

const router = express.Router();

router.get("/", listDonations);
router.get("/mine", auth, allowRoles("donor"), getMyDonations);
router.get("/:id", getDonationById);
router.post("/", auth, allowRoles("donor"), createDonation);
router.put("/:id", auth, allowRoles("donor", "admin"), updateDonation);
router.delete("/:id", auth, allowRoles("donor", "admin"), deleteDonation);

module.exports = router;