const express = require("express");
const router = express.Router();
const purchasesController =
  require("../../controllers/Purchases/purchasesController");

router.post("/create", purchasesController.createPurchaseOrder);
router.put("/:orderCode/update", purchasesController.updateOrder);
router.get("/list", purchasesController.getAllOrders);

module.exports = router;
