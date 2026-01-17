const { mainPool: db } = require("../../db");

const StateModel = {
  async getAllStates() {
    const [rows] = await db.query("SELECT * FROM state ORDER BY stateDescription ASC");
    return rows;
  },
};

module.exports = StateModel;
