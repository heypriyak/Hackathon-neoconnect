const express = require("express");
const { uploadMeetingMinute, listMeetingMinutes } = require("../controllers/meetingMinuteController");
const auth = require("../middleware/auth");
const allowRoles = require("../middleware/roles");
const upload = require("../middleware/upload");

const router = express.Router();

router.get("/", auth, allowRoles("Staff", "Secretariat", "Case Manager", "Admin"), listMeetingMinutes);
router.post(
  "/",
  auth,
  allowRoles("Secretariat", "Admin"),
  upload.single("minute"),
  uploadMeetingMinute
);

module.exports = router;
