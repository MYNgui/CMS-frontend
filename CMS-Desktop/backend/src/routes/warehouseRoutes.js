const express = require("express");
const router = express.Router();
const warehouseController = require("../controllers/warehouseController");

router.post("/createWarehouse", warehouseController.createWarehouse);
router.get("/getWarehouses", warehouseController.getAllWarehouses);
router.get("/getWarehouse/:warehouseCode", warehouseController.getWarehouseByCode);
router.put("/updateWarehouse/:warehouseCode", warehouseController.updateWarehouse);
router.delete("/deleteWarehouse/:warehouseCode", warehouseController.deleteWarehouse);

module.exports = router;
