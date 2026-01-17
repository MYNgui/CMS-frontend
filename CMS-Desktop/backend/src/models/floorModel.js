const { mainPool: db } = require("../../db");

const FloorModel = {
  async createFloor(data) {
    const sql = `
      INSERT INTO floor 
      (floorCode, floorLevelCode, floorLevelDescription, dimension, warehouseCode, createdAt, updatedAt)
      VALUES (?, ?, ?, ?, ?, NOW(), NOW())
    `;
    const [result] = await db.query(sql, [
      data.floorCode,
      data.floorLevelCode,
      data.floorLevelDescription,
      data.dimension,
      data.warehouseCode,
    ]);
    return result;
  },

  async getFloors(warehouseCode) {
    const [rows] = await db.query("SELECT * FROM floor WHERE warehouseCode = ?", [warehouseCode]);
    return rows;
  },

  async updateFloor(warehouseCode, origFloorCode, data) {
    const sql = `
      UPDATE floor SET 
        floorCode = ?, 
        floorLevelCode = ?, 
        floorLevelDescription = ?, 
        dimension = ?, 
        warehouseCode = ?, 
        updatedAt = NOW() 
      WHERE warehouseCode = ? AND floorCode = ?
    `;
    const [result] = await db.query(sql, [
      data.floorCode,
      data.floorLevelCode,
      data.floorLevelDescription,
      data.dimension,
      data.warehouseCode,
      warehouseCode,
      origFloorCode
    ]);

    // Check if floorCode changed or not, if yes then update in shelf table records also
    if(data.floorCode !== origFloorCode) {
        await db.query(`UPDATE shelf SET floorCode = ? WHERE warehouseCode = ? AND floorCode = ?`,
        [
            data.floorCode,
            data.warehouseCode,
            origFloorCode
        ]);
    }
   

    return result;
  },

  async deleteFloor(warehouseCode, floorCode) {
    const [result] = await db.query("DELETE FROM floor WHERE warehouseCode = ? AND floorCode = ?", [warehouseCode, floorCode]);

    // Delete shelf records also
    await db.query(`DELETE FROM shelf WHERE warehouseCode = ? AND floorCode = ?`, [warehouseCode, floorCode]);

    return result;
  }
};

module.exports = FloorModel;
