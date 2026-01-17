const StateModel = require("../models/stateModel");

const stateController = {
  async getAllStates(req, res) {
    try {
      const states = await StateModel.getAllStates();
      res.json(states);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
};

module.exports = stateController;
