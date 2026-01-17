const { mainPool: db } = require("../../db");

const stockModel = {
  async syncStock(inventoryAdjustmentDetailsData) {
    try {
      // Future will need warehouseCode, floorCode and shelfCode for unique stock update. Currently focus on one stock for each item only
      const [[row]] = await db.query(`
        SELECT adjustedQuantity AS adjustedQty
        FROM inventory_adjustment_detail
        WHERE adjustmentCode = ? AND itemCode = ?
      `, [inventoryAdjustmentDetailsData[0].adjustmentCode, inventoryAdjustmentDetailsData[0].itemCode]);
    
      await db.query(`
        UPDATE stock
        SET quantity = quantity + ?
        WHERE itemCode = ?
      `, [row.adjustedQty, inventoryAdjustmentDetailsData[0].itemCode]);

      return { success: true, message: 'Sync Stock successfully.' };
    } catch (err) {
      return { success: false, message: err.message };
    }
  },
  async getStockByItemCode(itemCode) {
    return db.query(
      `SELECT * FROM stock WHERE itemCode = ? LIMIT 1`,
      [itemCode]
    );
  },

  async getStockForUpdate(itemCode) {
    return db.query(
      `
        SELECT id, quantity
        FROM stock
        WHERE itemCode = ?
        AND status = 'ACTIVE'
        AND quantity > 0
        FOR UPDATE
      `,
      [itemCode]
    );
  },

  async createStock(data) {
    return db.query(
      `INSERT INTO stock 
        (stockCode, itemCode, quantity, status, assignDate, createdAt)
       VALUES (?, ?, ?, ?, ?, NOW())`,
      [
        data.stockCode,
        data.itemCode,
        data.quantity,
        data.status,
        data.assignDate,
      ]
    );
  },

  async increaseStock(itemCode, quantity) {
    return db.query(
      `UPDATE stock 
       SET quantity = quantity + ?, updatedAt = NOW()
       WHERE itemCode = ?`,
      [quantity, itemCode]
    );
  },

  async decreaseStock(itemCode, quantity) {
    return db.query(
      `UPDATE stock 
       SET quantity = quantity - ?, updatedAt = NOW()
       WHERE itemCode = ?`,
      [quantity, itemCode]
    );
  },
};

module.exports = stockModel;
