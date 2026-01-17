const { mainPool: db } = require("../../db");

const InvoiceModel = {

  async createInvoice(data) {
    const sql = `
      INSERT INTO invoice (
        invoiceCode,
        orderCode,
        invoiceDate,
        subtotal,
        taxAmount,
        totalAmount,
        currency,
        invoiceStatus,
        customerSnapshot,
        createdBy,
        createdAt,
        updatedAt
      ) VALUES (?, ?, NOW(), ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
    `;

    const values = [
      data.invoiceCode,
      data.orderCode,
      data.subtotal,
      data.taxAmount,
      data.totalAmount,
      data.currency || "MYR",
      data.invoiceStatus,
      JSON.stringify(data.customerSnapshot),
      data.createdBy
    ];

    await db.query(sql, values);
    return data;
  },

  async getInvoiceByCode(invoiceCode) {
    const [rows] = await db.query(
      `SELECT * FROM invoice WHERE invoiceCode = ?`,
      [invoiceCode]
    );
    return rows[0];
  },

  async updateInvoiceStatus(invoiceCode, status) {
    const sql = `
      UPDATE invoice
      SET invoiceStatus = ?, updatedAt = NOW()
      WHERE invoiceCode = ?
    `;
    await db.query(sql, [status, invoiceCode]);
  },

  async getTotalPaid(invoiceCode) {
    const sql = `
      SELECT IFNULL(SUM(paymentAmount), 0) AS totalPaid
      FROM payment
      WHERE invoiceCode = ?
      AND paymentStatus = 'SUCCESS'
    `;
    const [rows] = await db.query(sql, [invoiceCode]);
    return rows[0].totalPaid;
  }
};

module.exports = InvoiceModel;
