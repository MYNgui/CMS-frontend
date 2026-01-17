const InventoryModel = require("../../models/inventoryModel");
const StockModel = require("../../models/stockModel");

const inventoryController = {

  async getInventoryAdjustmentHistory(req, res) {
    try {
      const [inventory_adjustment_history] = await InventoryModel.getInventoryAdjustmentHistory(req.params.itemCode);
      res.json(inventory_adjustment_history);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async createInventoryAdjustment(req, res) {
    try {
      const data = req.body;
      const { inventoryAdjustmentDetails, ...inventoryAdjustmentData } = data;
      const inventoryAdjustmentDetailsData = inventoryAdjustmentDetails;

      let [getLatestAdjustmentCodeResult] = await InventoryModel.getLatestAdjustmentCode();

      let newAdjustmentCode;

      if(getLatestAdjustmentCodeResult === undefined) {
        newAdjustmentCode = "INV-ADJ-0000001";
      }
      else {
        let latestAdjustmentCode = getLatestAdjustmentCodeResult.adjustmentCode;
        let splitted = latestAdjustmentCode.split('-');
                
        newAdjustmentCode = 'INV-ADJ-' + String(parseInt(splitted[2]) + 1).padStart(7, '0');
      }

      inventoryAdjustmentData.adjustmentCode = newAdjustmentCode;
      
      inventoryAdjustmentDetailsData.forEach(detailData => {
        detailData.adjustmentCode = newAdjustmentCode;
      });

      console.log(inventoryAdjustmentData);
      console.log(inventoryAdjustmentDetailsData);

      const result = await InventoryModel.createInventoryAdjustment(inventoryAdjustmentData, inventoryAdjustmentDetailsData);

      const syncResult = await StockModel.syncStock(inventoryAdjustmentDetailsData);

      if (result.success && syncResult.success) {
        return res.json({ message: result.message +  syncResult.message});
      } else {
        return res.status(500).json({ error: result.message + syncResult.message });
      }

    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  },

};

module.exports = inventoryController;