const { mainPool: db } = require("../../db");

const statusModel = {
    async getStatusByCodeAndType(statusCode, statusType) {
        const [rows] = await db.query(`
            SELECT 
                *
            FROM 
                status
            WHERE
                statusCode = ? AND statusType = ?
        `, [statusCode, statusType]);

        return rows;
    },

    async getAllStatusesByType(statusType) {
        return await db.query(`
            SELECT 
                *
            FROM 
                status
            WHERE
                statusType = ?
        `, [statusType]);
    },
};

module.exports = statusModel;