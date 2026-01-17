const CityModel = require("../models/cityModel");

const cityController = {
  async getAllCities(req, res) {
    try {
      const cities = await CityModel.getAllCities();
      res.json(cities);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async getCitiesByState(req, res) {
    try {
      const cities = await CityModel.getCitiesByState(req.params.stateCode);
      res.json(cities);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
};

module.exports = cityController;
