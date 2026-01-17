const express = require("express");
const router = express.Router();
const statusController = require("../../controllers/Common/statusController");

router.get("/:statusType", statusController.getAllStatusesByType);

module.exports = router;
