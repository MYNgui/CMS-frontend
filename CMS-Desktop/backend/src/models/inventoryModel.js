const { mainPool: db } = require("../../db");

const inventoryModel = {
    async syncInventory(itemCode) {
      try {
        const [[row]] = await db.query(`
          SELECT IFNULL(SUM(quantity), 0) AS qty
          FROM stock
          WHERE itemCode = ? AND status = 'ACTIVE'
        `, [itemCode]);
      
        await db.query(`
          UPDATE inventory
          SET availableStock = ?
          WHERE itemCode = ?
        `, [row.qty, itemCode]);

        return { success: true, message: 'Sync Inventory successfully.' };
      } catch (err) {
        return { success: false, message: err.message };
      }
    },
    createInventory(data) {
        const sql = `INSERT INTO inventory 
                    (itemCode, openingStock, availableStock, reservedStock, minimumStock, reorderLevel)
                    VALUES (?, ?, ?, ?, ?, ?)`;
        const values = [
            data.itemCode, data.openingStock, data.openingStock, 0, data.minimumStock, data.reorderLevel
        ];

        return db.query(sql, values);
    },

    updateInventory(itemCode, data) {
        const sql = `UPDATE inventory SET openingStock = ?, minimumStock = ?, reorderLevel = ? WHERE itemCode = ?`;
        const values = [
            data.openingStock, data.minimumStock, data.reorderLevel, itemCode
        ];

        return db.query(sql, values);
    },

    getInventoryAdjustmentHistory(itemCode) {
        const sql = `
            SELECT
                a.adjustedAt,
                b.adjustmentType,
                b.adjustedQuantity,
                a.reason,
                a.description,
                a.adjustedBy
            FROM
                inventory_adjustment a, inventory_adjustment_detail b
            WHERE
                a.adjustmentCode = b.adjustmentCode
              AND
                b.itemCode = ?
            ORDER BY
                b.adjustmentCode DESC
        `;
        const values = [itemCode];

        return db.query(sql, values);
    },

    async getLatestAdjustmentCode() {
        let [rows] = await db.query(`SELECT adjustmentCode FROM inventory_adjustment ORDER BY adjustmentCode DESC LIMIT 1`);

        return rows;
    },

    async createInventoryAdjustment(invAdjData, invAdjDetailsData) {
        try {
          const invAdjDataInsSql = `
            INSERT INTO inventory_adjustment (adjustmentCode, reason, description, adjustedAt)
            VALUES (?, ?, ?, ?)
          `;
          const invAdjDataInsValues = [
            invAdjData.adjustmentCode,
            invAdjData.reason,
            invAdjData.description,
            invAdjData.adjustedAt,
          ];
      
          await db.query(invAdjDataInsSql, invAdjDataInsValues);
      
          for (const detailData of invAdjDetailsData) {
            const invAdjDetailsDataInsSql = `
              INSERT INTO inventory_adjustment_detail
              (adjustmentCode, adjustmentType, itemCode, availableQuantity, newQuantity, adjustedQuantity, unit)
              VALUES (?, ?, ?, ?, ?, ?, ?)
            `;
            const invAdjDetailsDataInsValues = [
              detailData.adjustmentCode,
              detailData.adjustmentType,
              detailData.itemCode,
              detailData.availableQuantity,
              detailData.newQuantity,
              detailData.adjustedQuantity,
              detailData.unit,
            ];
      
            await db.query(invAdjDetailsDataInsSql, invAdjDetailsDataInsValues);

            await this.updateInventoryStock(detailData.itemCode, detailData.adjustedQuantity);
          }
      
          return { success: true, message: 'Inventory adjustment created successfully.' };
        } catch (err) {
          return { success: false, message: err.message };
        }
    },

    async updateInventoryStock(itemCode, adjustedQuantity) {
        const sql = `UPDATE inventory SET availableStock = availableStock + ? WHERE itemCode = ?`;
        const values = [
            adjustedQuantity, itemCode
        ];

        return db.query(sql, values);
    },
};

module.exports = inventoryModel;