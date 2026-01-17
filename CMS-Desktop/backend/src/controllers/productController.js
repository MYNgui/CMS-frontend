const ProductModel = require("../models/productModel");

const productController = {
  async createProduct(req, res) {
    try {
      const data = req.body;
      data.productImage = req.body.productImage || null;

      const [result] = await ProductModel.createProduct(data);
      res.status(201).json({ id: result.insertId, ...data });
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  },

  async getAllProducts(req, res) {
    try {
      const [items] = await ProductModel.getAllProducts();
      res.json(items);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async getProductsBySupplier(req, res) {
    try {
      const [items] = await ProductModel.getProductsBySupplier(req.params.supplierCode);
      res.json(items);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async updateProductByCode(req, res) {
    try {
      const data = req.body;
      data.productImage = req.body.productImage || null;

      //Remove created at, then set updated at
      delete data.createdAt;
      data.updatedAt = new Date();

      console.log(data);

      await ProductModel.updateProductByCode(req.params.productCode, data);
      res.json({ message: "Product updated successfully", productCode: req.params.productCode });
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  },

  async deleteProductByCode(req, res) {
    try {
      await ProductModel.deleteProductByCode(req.params.productCode);
      res.json({ message: "Product deleted successfully" });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
};

module.exports = productController;
