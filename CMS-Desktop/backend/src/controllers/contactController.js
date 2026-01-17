const ContactModel = require("../models/contactModel");

const contactController = {
  async createContact(req, res) {
    try {
      const result = await ContactModel.createContact(req.body);

      let contactPersons = req.body.contactPersons;

      if(req.body.contactPersons.length > 0) {

        for (let idx = 0; idx < contactPersons.length; idx++) {
          const [getLatestContactPersonCodeResult] = await ContactModel.getLatestContactPersonCode();
        
          let newContactPersonCode;
          if (!getLatestContactPersonCodeResult) {
            newContactPersonCode = "CP-00001";
          } else {
            let latestContactPersonCode = getLatestContactPersonCodeResult.contactPersonCode;
            let splitted = latestContactPersonCode.split('-');
            newContactPersonCode = 'CP-' + String(parseInt(splitted[1]) + 1).padStart(5, '0');
          }
        
          contactPersons[idx].contactPersonCode = newContactPersonCode;
        }        

        await ContactModel.createContactPersons(contactPersons, req.body.contactCode);
      }

      res.status(201).json({ id: result.insertId, ...req.body });
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  },

  async getAllContacts(req, res) {
    try {
      const items = await ContactModel.getAllContacts();
      res.json(items);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async getContactsByType(req, res) {
    try {
      const items = await ContactModel.getContactsByType(req.params.type);
      res.json(items);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async getLatestContactId(req, res) {
    try {
      const item = await ContactModel.getLatestContactId(req.params.type);
      res.json(item);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async updateContact(req, res) {
    try {
      const { contactPersons, ...contact } = req.body;

      //Remove contactCode from structure, to prevent update on Primary and Unique Key
      delete contact.contactCode;

      //Remove created at, updated at
      delete contact.createdAt;
      delete contact.updatedAt;
      delete contactPersons.createdAt;
      delete contactPersons.updatedAt;

      const result = await ContactModel.updateContact(req.params.contactCode, contact);

      //Remove existing Contact Persons, and insert again
      if(contactPersons.length > 0) {
        await ContactModel.deleteContactPersons(req.params.contactCode);
      }
  
      if(contactPersons.length > 0) {
        await ContactModel.createContactPersons(contactPersons, req.params.contactCode);
      }

      res.json(result);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  },

  async deleteContact(req, res) {
    try {
      const result = await ContactModel.deleteContact(req.params.contactCode);
    
      await ContactModel.deleteContactPersons(req.params.contactCode);

      res.json({ message: "Deleted successfully", result });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
};

module.exports = contactController;
