const express = require("express");
const router = express.Router();
const FloorController = require("../controllers/floorController");

router.post("/createFloor", FloorController.createFloor);
router.get("/getFloors/:warehouseCode", FloorController.getFloors);
router.put("/updateFloor/:warehouseCode/:origFloorCode", FloorController.updateFloor);
router.delete("/deleteFloor/:warehouseCode/:floorCode", FloorController.deleteFloor);

module.exports = router;


