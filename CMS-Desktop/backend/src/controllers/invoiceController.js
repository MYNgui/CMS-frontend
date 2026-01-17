const InvoiceModel = require("../models/invoiceModel");
const PaymentModel = require("../models/paymentModel");
const OrderModel = require("../models/orderModel");
const ContactModel = require("../models/contactModel");
const CompanyModel = require("../models/companyModel");
const generateCodes = require("../utils/codeGenerator");
const generateInvoicePdf = require("../utils/invoicePdfGenerator");


const invoiceController = {

  async createInvoiceFromOrder(req, res) {
    try {
      let datetimeNow = dayjs(Date.now()).format('YYYYMMDD-HHmmss');
      let codes = generateCodes(datetimeNow);

      const order = req.body;

      const invoiceData = {
        invoiceCode: codes.invoiceCode,
        orderCode: order.orderCode,
        subtotal: order.subtotal || order.totalAmount,
        taxAmount: order.taxAmount || 0,
        totalAmount: order.totalAmount,
        invoiceStatus: "ISSUED",
        customerSnapshot: {
          contactCode: order.contactCode,
          displayName: order.contactName || "Walk-in Customer"
        },
        createdBy: order.createdBy
      };

      await InvoiceModel.createInvoice(invoiceData);

      res.status(201).json(invoiceData);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  },

  async getInvoiceByCode(req, res) {
    try {
      const invoice = await InvoiceModel.getInvoiceByCode(
        req.params.invoiceCode
      );
      res.json(invoice);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async generateInvoice(req, res) {
    try {
      const { invoiceCode } = req.params;

      const invoice = await InvoiceModel.getInvoiceByCode(invoiceCode);
      if (!invoice) {
        return res.status(404).json({ message: "Invoice not found" });
      }

      const [order] = await OrderModel.getOrderByCode(invoice.orderCode);
      const [order_detail] = await OrderModel.getOrderDetails(invoice.orderCode);
      const [customer] =
        await ContactModel.getContactByContactCode(
          invoice.customerSnapshot.contactCode
        );

      const company = (await CompanyModel.getAllCompanies())[0];
      const payments = await PaymentModel.getPaymentsByInvoice(invoiceCode);

      generateInvoicePdf(res, {
        invoice,
        order,
        order_detail,
        payments,
        customer,
        company
      });

    } catch (err) {
      console.log(err);
      res.status(500).json({ error: err.message });
    }
  }
};

module.exports = invoiceController;
