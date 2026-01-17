const express = require("express");
const router = express.Router();
const itemController = require("../../controllers/Item/itemController");

router.post("/createItem", itemController.createItem);
router.get("/getAllItems", itemController.getAllItems);
router.put("/updateItem/:itemCode", itemController.updateItemByCode);
router.delete("/deleteItem/:itemCode", itemController.deleteItemByCode);

module.exports = router;
