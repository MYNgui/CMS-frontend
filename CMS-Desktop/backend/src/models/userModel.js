const { mainPool: db } = require("../../db");

const userModel = {

    async createUser(data) {
        const sql = `
            INSERT INTO users 
                (username, name, email, password, roleCode, companyCode, profilePicture, status) 
            VALUES 
                (?, ?, ?, ?, ?, ?, ?, ?)
        `;

        const values = [
            data.username, data.name, data.email, data.password, data.roleCode, data.companyCode, data.profilePicture, data.status
        ];

        return db.query(sql, values);
    },

    async validateEmailAndUsername(action, email, username) {
        return db.query(
            action === 'C' ?
            `SELECT * FROM users WHERE email = ? OR username = ?`
            :
            `SELECT * FROM users WHERE email = ? AND username != ?`
            , [email, username]);
    },

    async updateUser(data, username) {
        const fields = ['name = ?', 'email = ?', 'roleCode = ?', 'status = ?', 'profilePicture = ?'];
        const params = [data.name, data.email, data.roleCode, data.status, data.profilePicture];
        
        if (data.password && data.password.trim() !== '') {
          fields.push('password = ?');
          params.push(data.password);
        }
        
        params.push(data.username);

        const sql = `
          UPDATE users
          SET ${fields.join(',\n')}
          WHERE username = ?
        `;
        
        const values = params;

        return db.query(sql, values);
    },

    getAllUsers() {
        return db.query(`
            SELECT 
                a.*,
                b.roleName 
            FROM 
                users a, user_roles b
            WHERE 
                a.roleCode = b.roleCode
        `);
    },

    getAllRoles() {
        return db.query(`SELECT * FROM user_roles`);
    }

};

module.exports = userModel;