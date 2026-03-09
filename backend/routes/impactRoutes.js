const express = require("express");
const { listImpactStories, createImpactStory } = require("../controllers/impactController");
const auth = require("../middleware/auth");
const allowRoles = require("../middleware/roles");

const router = express.Router();

router.get("/", auth, allowRoles("Staff", "Secretariat", "Case Manager", "Admin"), listImpactStories);
router.post("/", auth, allowRoles("Secretariat", "Admin"), createImpactStory);

module.exports = router;
