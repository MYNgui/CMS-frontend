const { mainPool: db } = require("../../db");

const ProductModel = {
  createProduct(data) {
    const {
      productCode, productName, description, categoryCode, supplierCode,
      costPrice, sellingPrice, taxRate, minimumStock, unit, status,
      brand, sku, productImage
    } = data;

    const sql = `
      INSERT INTO product (
        productCode, productName, description, categoryCode, supplierCode,
        costPrice, sellingPrice, taxRate, minimumStock, unit, status,
        brand, sku, productImage
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const values = [
      productCode, productName, description, categoryCode, supplierCode,
      costPrice, sellingPrice, taxRate, minimumStock, unit, status,
      brand, sku, productImage
    ];

    return db.query(sql, values);
  },

  getAllProducts() {
    return db.query("SELECT * FROM product");
  },

  getProductsBySupplier(supplierCode) {
    return db.query("SELECT * FROM product WHERE supplierCode = ?", [supplierCode]);
  },

  updateProductByCode(productCode, data) {
    const sql = "UPDATE product SET ? WHERE productCode = ?";
    return db.query(sql, [data, productCode]);
  },

  deleteProductByCode(productCode) {
    return db.query("DELETE FROM product WHERE productCode = ?", [productCode]);
  },
};

module.exports = ProductModel;
