const { mainPool: db } = require("../../db");

const itemModel = {
    createItem(data) {
        const sql = `
            INSERT INTO item 
                (itemCode, itemName, description, categoryCode, 
                 costPrice, sellingPrice, taxRate, minimumStock,
                 unit, status, brand, sku, itemImage) 
            VALUES 
                (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

        const values = [
            data.itemCode, data.itemName, data.description, data.categoryCode,
            data.costPrice, data.sellingPrice, data.taxRate, data.minimumStock,
            data.unit, data.status, data.brand, data.sku, data.itemImage
        ];

        return db.query(sql, values);
    },

    async getLatestItemCode() {
        let [rows] = await db.query(`SELECT itemCode FROM item ORDER BY itemCode DESC LIMIT 1`);

        return rows;
    },

    getAllItems() {
        return db.query(`
            SELECT 
                a.*,
                b.openingStock,
                b.availableStock,
                b.reservedStock,
                b.minimumStock,
                b.reorderLevel
            FROM item a, inventory b
            WHERE a.itemCode = b.itemCode;
        `);
    },

    updateItemByCode(itemCode, data) {
        const sql = `
            UPDATE item SET ? WHERE itemCode = ?
        `;

        return db.query(sql, [data, itemCode]);
    },

    deleteItemByCode(itemCode) {
        const sql = `
            DELETE FROM item WHERE itemCode = ?
        `;

        return db.query(sql, itemCode);
    },
};

module.exports = itemModel;