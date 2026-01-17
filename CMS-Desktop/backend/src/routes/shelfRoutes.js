const express = require("express");
const router = express.Router();
const ShelfController = require("../controllers/shelfController");

router.post("/createShelf", ShelfController.createShelf);
router.get("/getShelvesByFloorCodeWarehouseCode/:warehouseCode/:floorCode", ShelfController.getShelvesByFloorCodeWarehouseCode);
router.get("/getShelvesById/:id", ShelfController.getShelfById);
router.put("/updateShelf/:id", ShelfController.updateShelf);
router.delete("/deleteShelf/:id", ShelfController.deleteShelf);

module.exports = router;
