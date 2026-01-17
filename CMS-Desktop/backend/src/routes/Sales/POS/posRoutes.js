const express = require("express");
const router = express.Router();
const posController =
  require("../../../controllers/Sales/POS/posController");

router.post("/checkout", posController.checkout);
router.get("/history", posController.getSalesHistory);
router.get("/receipt/:orderCode", posController.getReceipt);

module.exports = router;
