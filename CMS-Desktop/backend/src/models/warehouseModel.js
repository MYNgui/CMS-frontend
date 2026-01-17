const { mainPool: db } = require("../../db");

const WarehouseModel = {
  async createWarehouse(data) {
    const sql = `
      INSERT INTO warehouse 
      (warehouseCode, warehouseName, latitude, longitude)
      VALUES (?, ?, ?, ?)
    `;
    const values = [data.warehouseCode, data.warehouseName, data.latitude, data.longitude];
    const [result] = await db.query(sql, values);
    return result;
  },

  async getAllWarehouses() {
    const [results] = await db.query("SELECT * FROM warehouse");
    return results;
  },

  async getWarehouseByCode(warehouseCode) {
    const [results] = await db.query("SELECT * FROM warehouse WHERE warehouseCode = ?", [warehouseCode]);
    return results[0];
  },

  async updateWarehouse(warehouseCode, data) {
    const sql = `
      UPDATE warehouse 
      SET warehouseName = ?, latitude = ?, longitude = ? 
      WHERE warehouseCode = ?
    `;
    const values = [data.warehouseName, data.latitude, data.longitude, warehouseCode];
    const [result] = await db.query(sql, values);
    return result;
  },

  async deleteWarehouse(warehouseCode) {
    const [result] = await db.query("DELETE FROM warehouse WHERE warehouseCode = ?", [warehouseCode]);

    // Delete records in floor and shelf also
    await db.query(`DELETE FROM floor WHERE warehouseCode = ?`, [warehouseCode]);
    await db.query(`DELETE FROM shelf WHERE warehouseCode = ?`, [warehouseCode]);

    return result;
  },
};

module.exports = WarehouseModel;
