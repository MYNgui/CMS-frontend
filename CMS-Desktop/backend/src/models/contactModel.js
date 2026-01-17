const { mainPool: db } = require("../../db");

const ContactModel = {
  async createContact(data) {
    const [result] = await db.query(
      `INSERT INTO contact 
      (contactCode, contactType, legalName, displayName, registrationType, registrationNo, oldRegistrationNo, tinCode, SSTRegistrationNo, address1, address2, address3, city, state, country, poscode, createdAt, updatedAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
      [
        data.contactCode,
        data.contactType,
        data.legalName,
        data.displayName,
        data.registrationType,
        data.registrationNo,
        data.oldRegistrationNo,
        data.tinCode,
        data.SSTRegistrationNo,
        data.address1,
        data.address2,
        data.address3,
        data.city,
        data.state,
        data.country,
        data.poscode,
      ]
    );
    return result;
  },

  async createContactPersons(contactPersons, contactCode) {
    contactPersons.forEach(async person => {
        await db.query(
            `INSERT INTO contactperson (contactCode, contactPersonCode, contactPersonTitle, contactPersonName, contactPersonNo, email)
            VALUES (?, ?, ?, ?, ?, ?)`,
            [contactCode, person.contactPersonCode, person.contactPersonTitle, person.contactPersonName, person.contactPersonNo, person.email]
        );
    });

    console.log("Contact Persons created successfully");
  },

  async getAllContacts() {
    const [rows] = await db.query(
      `SELECT c.*,
       JSON_ARRAYAGG(
        JSON_OBJECT(
            'contactCode', cp.contactCode,
            'contactPersonTitle', cp.contactPersonTitle,
            'contactPersonName', cp.contactPersonName,
            'contactPersonNo', cp.contactPersonNo,
            'email', cp.email
        )
       ) AS contactPersons 
       FROM contact c
       LEFT JOIN contactperson cp ON c.contactCode = cp.contactCode
       GROUP BY c.id, c.contactCode`
    );
    return rows;
  },

  async getLatestContactPersonCode() {
    let [rows] = await db.query(`SELECT contactPersonCode FROM contactperson ORDER BY contactPersonCode DESC LIMIT 1`);

    return rows;
  },

  async getContactByContactCode(contactCode) {
    const [rows] = await db.query(
      `SELECT c.*, cp.* 
      FROM contact c
      LEFT JOIN contactperson cp ON c.contactCode = cp.contactCode
      WHERE c.contactCode = ?`,
      [contactCode]
    );
    return rows;
  },

  async getContactsByType(type) {
    const [rows] = await db.query(
      `SELECT c.*, cp.* 
       FROM contact c
       LEFT JOIN contactperson cp ON c.contactCode = cp.contactCode
       WHERE c.contactType = ?`,
      [type]
    );
    return rows;
  },

  async getLatestContactId(type) {
    const [rows] = await db.query(
      `SELECT contactCode FROM contact 
       WHERE contactType = ? 
       ORDER BY contactCode DESC 
       LIMIT 1`,
      [type]
    );
    return rows;
  },

  async updateContact(contactCode, data) {
    const [result] = await db.query(
      `UPDATE contact SET ? WHERE contactCode = ?`,
      [data, contactCode]
    );
    return result;
  },

  async deleteContact(contactCode) {
    const [result] = await db.query(`DELETE FROM contact WHERE contactCode = ?`, [contactCode]);
    return result;
  },

  async deleteContactPersons(contactCode) {
    const [result] = await db.query(`DELETE FROM contactperson WHERE contactCode = ?`, [contactCode]);
    return result;
  },
};

module.exports = ContactModel;
