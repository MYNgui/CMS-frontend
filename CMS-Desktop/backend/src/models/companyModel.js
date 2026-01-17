const { mainPool: db } = require("../../db");

const CompanyModel = {
  async createCompany(data) {
    const sql = `
      INSERT INTO company (
        companyCode, legalName, displayName, registrationType, registrationNo,
        oldRegistrationNo, tinCode, msicCode, country, currency,
        contactNo, email, createdAt, updatedAt
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
    `;
    const values = [
      data.companyCode,
      data.legalName,
      data.displayName,
      data.registrationType,
      data.registrationNo,
      data.oldRegistrationNo,
      data.tinCode,
      data.msicCode,
      data.country || "Malaysia",
      data.currency || "MYR",
      data.contactNo,
      data.email,
    ];

    const [result] = await db.query(sql, values);
    return { id: result.insertId, ...data };
  },

  async getAllCompanies() {
    const [rows] = await db.query("SELECT * FROM company");
    return rows;
  },

  async getCompanyByCode(companyCode) {
    const [rows] = await db.query(`SELECT * FROM company WHERE companyCode = ?`, companyCode);
    return rows;
  },

  async updateCompany(companyCode, data) {
    const sql = `
      UPDATE company SET 
        companyCode = ?, legalName = ?, displayName = ?, registrationType = ?, registrationNo = ?,
        oldRegistrationNo = ?, tinCode = ?, msicCode = ?, country = ?, currency = ?,
        contactNo = ?, email = ?, updatedAt = NOW()
      WHERE companyCode = ?
    `;
    const values = [
      data.companyCode,
      data.legalName,
      data.displayName,
      data.registrationType,
      data.registrationNo,
      data.oldRegistrationNo,
      data.tinCode,
      data.msicCode,
      data.country,
      data.currency,
      data.contactNo,
      data.email,
      companyCode
    ];

    const [result] = await db.query(sql, values);
    return result;
  },
};

module.exports = CompanyModel;
