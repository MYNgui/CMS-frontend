const Floor = require("../models/floorModel");

const FloorController = {
  async createFloor(req, res) {
    try {
      const result = await Floor.createFloor(req.body);
      res.status(201).json({ message: "Floor created", id: result.insertId });
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  },

  async getFloors(req, res) {
    try {
      const floors = await Floor.getFloors(req.params.warehouseCode);
      res.json(floors);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async updateFloor(req, res) {
    try {
      await Floor.updateFloor(req.params.warehouseCode, req.params.origFloorCode, req.body);
      res.json({ message: "Floor updated" });
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  },

  async deleteFloor(req, res) {
    try {
      await Floor.deleteFloor(req.params.warehouseCode, req.params.floorCode);
      res.json({ message: "Floor deleted" });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
};

module.exports = FloorController;
