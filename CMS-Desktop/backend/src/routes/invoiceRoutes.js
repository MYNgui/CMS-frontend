const express = require("express");
const router = express.Router();
const invoiceController = require("../controllers/invoiceController");

router.post("/createFromOrder", invoiceController.createInvoiceFromOrder);
router.get("/getByCode/:invoiceCode", invoiceController.getInvoiceByCode);
router.get("/pdf/:invoiceCode", invoiceController.generateInvoice);

module.exports = router;
