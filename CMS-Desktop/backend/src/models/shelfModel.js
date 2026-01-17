const { mainPool: db } = require("../../db");

const ShelfModel = {
  async createShelf(data) {
    const sql = `
      INSERT INTO shelf 
      (shelfCode, shelfName, type, height, 
       position_x, position_y, position_z, 
       rotation_x, rotation_y, rotation_z, 
       warehouseCode, floorCode, createdAt, updatedAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
    `;
    const [result] = await db.query(sql, [
      data.shelfCode,
      data.shelfName,
      data.type,
      data.height,
      data.position_x,
      data.position_y,
      data.position_z,
      data.rotation_x,
      data.rotation_y,
      data.rotation_z,
      data.warehouseCode,
      data.floorCode,
    ]);
    return result;
  },

  async getShelvesByFloorCodeWarehouseCode(warehouseCode, floorCode) {
    const [rows] = await db.query("SELECT * FROM shelf WHERE floorCode = ? AND warehouseCode = ?", [floorCode, warehouseCode]);
    return rows;
  },

  async getShelfById(id) {
    const [rows] = await db.query("SELECT * FROM shelf WHERE id = ?", [id]);
    return rows[0];
  },

  async updateShelf(id, data) {
    const sql = `
      UPDATE shelf SET 
        shelfCode = ?, shelfName = ?, type = ?, height = ?, 
        position_x = ?, position_y = ?, position_z = ?, 
        rotation_x = ?, rotation_y = ?, rotation_z = ?, 
        updatedAt = NOW()
      WHERE id = ?
    `;
    const [result] = await db.query(sql, [
      data.shelfCode,
      data.shelfName,
      data.type,
      data.height,
      data.position_x,
      data.position_y,
      data.position_z,
      data.rotation_x,
      data.rotation_y,
      data.rotation_z,
      id
    ]);
    return result;
  },

  async deleteShelf(id) {
    const [result] = await db.query("DELETE FROM shelf WHERE id = ?", [id]);
    return result;
  }
};

module.exports = ShelfModel;
