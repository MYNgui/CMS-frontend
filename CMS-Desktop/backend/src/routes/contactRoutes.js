const express = require("express");
const router = express.Router();
const contactController = require("../controllers/contactController");

router.post("/createContact", contactController.createContact);
router.get("/getAllContacts", contactController.getAllContacts);
router.get("/getContactsByType/:type", contactController.getContactsByType);
router.get("/getContactLatestId/:type", contactController.getLatestContactId);
router.put("/updateContact/:contactCode", contactController.updateContact);
router.delete("/deleteContact/:contactCode", contactController.deleteContact);

module.exports = router;
