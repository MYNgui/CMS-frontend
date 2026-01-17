const express = require("express");
const router = express.Router();
const inventoryController = require("../../controllers/Inventory/inventoryController");

router.get("/:itemCode/adjustmentHistories", inventoryController.getInventoryAdjustmentHistory);
router.put("/:itemCode/adjustStock", inventoryController.createInventoryAdjustment);

module.exports = router;
