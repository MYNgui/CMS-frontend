const ItemModel = require("../../models/itemModel");
const InventoryModel = require("../../models/inventoryModel");
const StockModel = require("../../models/stockModel");
const dayjs = require('dayjs');

const itemController = {
    async createItem(req, res) {
        try {
            let datetimeNow = dayjs(Date.now()).format('YYYYMMDDHHmmss');

            const data = req.body;
            data.itemImage = req.body.itemImage || null;
      
            //Get latest Item Code and +1
            let [getLatestItemCodeResult] = await ItemModel.getLatestItemCode();

            let newItemCode;

            if(getLatestItemCodeResult === undefined) {
                newItemCode = 'ITM-00001';
            }
            else {
                let latestItemCode = getLatestItemCodeResult.itemCode;
                let splitted = latestItemCode.split('-');
                
                newItemCode = 'ITM-' + String(parseInt(splitted[1]) + 1).padStart(5, '0');
            }
            
            data.itemCode = newItemCode;

            const [result] = await ItemModel.createItem(data);

            const [createInventoryRes] = await InventoryModel.createInventory(data);

            let temp = newItemCode.split('-')[1];
            let newStockCode = 'STK-' + temp;
            let stockData = {
              stockCode: newStockCode,
              itemCode: newItemCode,
              quantity: data.openingStock,
              status: data.openingStock > 0 ? 'ACTIVE' : 'INACTIVE',
              assignDate: datetimeNow,              
            };

            const [createStockRes] = await StockModel.createStock(stockData);

            res.status(201).json({ id: result.insertId, ...data });
          } catch (err) {
            res.status(400).json({ error: err.message });
          }
    },

    async getAllItems(req, res) {
        try {
          const [items] = await ItemModel.getAllItems();
          res.json(items);
        } catch (err) {
          res.status(500).json({ error: err.message });
        }
    },

    async updateItemByCode(req, res) {
        try {
          const data = req.body;
          data.itemImage = req.body.itemImage || null;
    
          //Remove created at, then set updated at
          delete data.createdAt;
          data.updatedAt = new Date();
    
          const {
            openingStock,
            availableStock,
            reservedStock,
            minimumStock,
            reorderLevel,
            ...itemData
          } = data || {};
          
          const inventoryData = {
            openingStock,
            availableStock,
            reservedStock,
            minimumStock,
            reorderLevel,
          };
    
          await ItemModel.updateItemByCode(req.params.itemCode, itemData);

          await InventoryModel.updateInventory(req.params.itemCode, inventoryData);

          res.json({ message: "Item updated successfully", itemCode: req.params.itemCode });
        } catch (err) {
          res.status(400).json({ error: err.message });
        }
    },
    
    async deleteItemByCode(req, res) {
        try {
          await ItemModel.deleteItemByCode(req.params.itemCode);
          res.json({ message: "Item deleted successfully" });
        } catch (err) {
          res.status(500).json({ error: err.message });
        }
    },

};

module.exports = itemController;