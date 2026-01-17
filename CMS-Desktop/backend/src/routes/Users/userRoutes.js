const express = require("express");
const router = express.Router();
const userController = require("../../controllers/Users/userController");

router.get("/getAllUsers", userController.getAllUsers);
router.get("/getAllRoles", userController.getAllRoles);
router.post("/create", userController.createUser);
router.put("/:username/update", userController.updateUser);

module.exports = router;
