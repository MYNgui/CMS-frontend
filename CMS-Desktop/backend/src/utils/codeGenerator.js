module.exports = function generateCodes (datetimeNow) {

  return {
    invoiceCode: `INV-${datetimeNow}`,
    paymentCode: `PAY-${datetimeNow}`,
    salesOrderCode: `SO-${datetimeNow}`,
    salesOrderDetailCode: `SLS-${datetimeNow}`
  };
};
