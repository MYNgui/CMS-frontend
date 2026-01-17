const WarehouseModel = require("../models/warehouseModel");

const warehouseController = {
  async createWarehouse(req, res) {
    try {
      const result = await WarehouseModel.createWarehouse(req.body);
      res.status(201).json({ id: result.insertId, ...req.body });
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  },

  async getAllWarehouses(req, res) {
    try {
      const warehouses = await WarehouseModel.getAllWarehouses();
      res.json(warehouses);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async getWarehouseByCode(req, res) {
    try {
      const warehouse = await WarehouseModel.getWarehouseByCode(req.params.warehouseCode);
      if (!warehouse) return res.status(404).json({ message: "Warehouse not found" });
      res.json(warehouse);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async updateWarehouse(req, res) {
    try {
      const result = await WarehouseModel.updateWarehouse(req.params.warehouseCode, req.body);
      if (result.affectedRows === 0) return res.status(404).json({ message: "Warehouse not found" });
      res.json({ message: "Warehouse updated successfully" });
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  },

  async deleteWarehouse(req, res) {
    try {
      const result = await WarehouseModel.deleteWarehouse(req.params.warehouseCode);
      if (result.affectedRows === 0) return res.status(404).json({ message: "Warehouse not found" });
      res.json({ message: "Warehouse deleted successfully" });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
};

module.exports = warehouseController;
