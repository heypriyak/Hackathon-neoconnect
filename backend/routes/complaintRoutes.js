const express = require("express");
const {
  createComplaint,
  listComplaints,
  getComplaintById,
  assignComplaint,
  updateComplaint,
  complaintAnalytics,
  resolvedDigest,
} = require("../controllers/complaintController");
const auth = require("../middleware/auth");
const allowRoles = require("../middleware/roles");
const upload = require("../middleware/upload");

const router = express.Router();

router.post(
  "/",
  auth,
  allowRoles("Staff", "Secretariat", "Case Manager", "Admin"),
  upload.array("attachments", 5),
  createComplaint
);
router.get("/", auth, allowRoles("Staff", "Secretariat", "Case Manager", "Admin"), listComplaints);
router.get("/analytics/summary", auth, allowRoles("Secretariat", "Admin"), complaintAnalytics);
router.get("/resolved-digest", auth, allowRoles("Staff", "Secretariat", "Case Manager", "Admin"), resolvedDigest);
router.get("/:id", auth, allowRoles("Staff", "Secretariat", "Case Manager", "Admin"), getComplaintById);
router.patch("/:id/assign", auth, allowRoles("Secretariat", "Admin"), assignComplaint);
router.patch("/:id", auth, allowRoles("Case Manager", "Secretariat", "Admin"), updateComplaint);

module.exports = router;
