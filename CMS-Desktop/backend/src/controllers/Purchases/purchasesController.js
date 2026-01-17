const OrderModel = require("../../models/orderModel");
const ContactModel = require("../../models/contactModel");
const StatusModel = require('../../models/statusModel');

const purchasesController = {

  async createPurchaseOrder(req, res) {
    try {
      let order = req.body;

      order.orderType = 'PUR';
      order.orderCode = `PUR-${Date.now()}`;

      await OrderModel.createOrder(order);

      for (let od_idx = 0; od_idx < order.orderDetails.length; od_idx++) {

        order.orderDetails[od_idx].orderDetailCode =
          await purchasesController.generateOrderDetailCode();

        let order_detail = order.orderDetails[od_idx];
        order_detail.orderCode = order.orderCode;

        if (!order_detail.isItemExists) {
          order_detail.itemCode = "TEMP";
        }

        await OrderModel.createOrderDetail(order_detail);
      }

      res.json(order);

    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  },

  async updateOrder(req, res) {
    try {
      const order = req.body;

      await OrderModel.updateOrder(req.params.orderCode, order);
      await OrderModel.deleteOrderDetails(req.params.orderCode);

      for (let od_idx = 0; od_idx < order.orderDetails.length; od_idx++) {

        order.orderDetails[od_idx].orderDetailCode =
          await purchasesController.generateOrderDetailCode();

        let order_detail = order.orderDetails[od_idx];
        order_detail.orderCode = order.orderCode;

        if (!order_detail.isItemExists) {
          order_detail.itemCode = "TEMP";
        }

        await OrderModel.createOrderDetail(order_detail);
      }

      res.json(order);

    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  },

  async generateOrderDetailCode() {
    return `PURD-${Date.now()}`;
  },

  async getAllOrders(req, res) {
    try {
      let orderType = 'PUR';

      let [items] = await OrderModel.getAllOrders(orderType);

      const updatedItems = await Promise.all(
        items.map(async (item) => {

          let [supplierContactDetails] =
            await ContactModel.getContactByContactCode(item.contactCode);

          let [orderDetails] =
            await OrderModel.getOrderDetails(item.orderCode);

          let [statusDetails] =
            await StatusModel.getStatusByCodeAndType(item.status, 'purchase_order');

          return {
            ...item,
            supplierContactDetails,
            orderDetails,
            statusDetails,
          };
        })
      );

      res.json(updatedItems);

    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  }
};

module.exports = purchasesController;
