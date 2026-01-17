const express = require("express");
const router = express.Router();
const paymentController = require("../controllers/paymentController");

router.post("/createPayment", paymentController.createPayment);
router.get("/by-invoice/:invoiceCode", paymentController.getPaymentsByInvoice);

module.exports = router;
