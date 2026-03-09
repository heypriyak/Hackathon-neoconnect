const express = require("express");
const { createPoll, listPolls, votePoll } = require("../controllers/pollController");
const auth = require("../middleware/auth");
const allowRoles = require("../middleware/roles");

const router = express.Router();

router.get("/", auth, allowRoles("Staff", "Secretariat", "Case Manager", "Admin"), listPolls);
router.post("/", auth, allowRoles("Secretariat", "Admin"), createPoll);
router.post("/:id/vote", auth, allowRoles("Staff", "Secretariat", "Case Manager", "Admin"), votePoll);

module.exports = router;
