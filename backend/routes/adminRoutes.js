const express = require("express");
const {
	listUsers,
	listCaseManagers,
	updateUserRole,
	getSecuritySettings,
	updateSecuritySettings,
} = require("../controllers/adminController");
const auth = require("../middleware/auth");
const allowRoles = require("../middleware/roles");

const router = express.Router();

router.get("/users", auth, allowRoles("Admin"), listUsers);
router.get("/case-managers", auth, allowRoles("Secretariat", "Admin"), listCaseManagers);
router.patch("/users/:id/role", auth, allowRoles("Admin"), updateUserRole);
router.get("/security", auth, allowRoles("Admin"), getSecuritySettings);
router.patch("/security", auth, allowRoles("Admin"), updateSecuritySettings);

module.exports = router;
