const express = require("express");
const router = express.Router();
const purchaseReceiveController = require("../../controllers/Inventory/purchaseReceiveController");

router.post("/receive", purchaseReceiveController.receive);

module.exports = router;
