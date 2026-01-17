const Shelf = require("../models/shelfModel");

const ShelfController = {
  async createShelf(req, res) {
    try {
        console.log(req.body);
      const result = await Shelf.createShelf(req.body);
      res.status(201).json({ message: "Shelf created", id: result.insertId });
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  },

  async getShelvesByFloorCodeWarehouseCode(req, res) {
    try {
      const shelves = await Shelf.getShelvesByFloorCodeWarehouseCode(req.params.warehouseCode, req.params.floorCode);
      res.json(shelves);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async getShelfById(req, res) {
    try {
      const shelf = await Shelf.getShelfById(req.params.id);
      res.json(shelf);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async updateShelf(req, res) {
    try {
        console.log(req.body);
      await Shelf.updateShelf(req.params.id, req.body);
      res.json({ message: "Shelf updated" });
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  },

  async deleteShelf(req, res) {
    try {
      await Shelf.deleteShelf(req.params.id);
      res.json({ message: "Shelf deleted" });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
};

module.exports = ShelfController;
