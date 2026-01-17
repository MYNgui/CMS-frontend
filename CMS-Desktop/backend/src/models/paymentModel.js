const { mainPool: db } = require("../../db");

const PaymentModel = {

  async createPayment(data) {
    const sql = `
      INSERT INTO payment (
        paymentCode,
        invoiceCode,
        paymentDate,
        paymentAmount,
        paymentMethod,
        paymentStatus,
        referenceNo,
        notes,
        createdAt,
        updatedAt
      ) VALUES (?, ?, NOW(), ?, ?, ?, ?, ?, NOW(), NOW())
    `;

    const values = [
      data.paymentCode,
      data.invoiceCode,
      data.paymentAmount,
      data.paymentMethod,
      data.paymentStatus,
      data.referenceNo || null,
      data.notes || null
    ];

    await db.query(sql, values);
    return data;
  },

  async getPaymentsByInvoice(invoiceCode) {
    const [rows] = await db.query(
      `SELECT * FROM payment WHERE invoiceCode = ? ORDER BY paymentDate`,
      [invoiceCode]
    );
    return rows;
  }
};

module.exports = PaymentModel;
