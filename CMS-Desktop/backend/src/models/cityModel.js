const { mainPool: db } = require("../../db");

const CityModel = {
  async getAllCities() {
    const [rows] = await db.query("SELECT * FROM city ORDER BY cityDescription ASC");
    return rows;
  },

  async getCitiesByState(stateCode) {
    const [rows] = await db.query(
      "SELECT * FROM city WHERE stateCode = ? ORDER BY cityDescription ASC",
      [stateCode]
    );
    return rows;
  },
};

module.exports = CityModel;
