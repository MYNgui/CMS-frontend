const StatusModel = require("../../models/statusModel");

const statusController = {

    async getAllStatusesByType(req, res) {
        try {
          const [status] = await StatusModel.getAllStatusesByType(req.params.statusType);
          res.json(status);
        } catch (err) {
          res.status(500).json({ error: err.message });
        }
    },

};

module.exports = statusController;