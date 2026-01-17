const express = require("express");
const router = express.Router();
const stateController = require("../controllers/stateController");

router.get("/getAllStates", stateController.getAllStates);

module.exports = router;
