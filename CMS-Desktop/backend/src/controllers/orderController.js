const OrderModel = require("../models/orderModel");

const ContactModel = require("../models/contactModel");

const StatusModel = require('../models/statusModel');

const orderController = {
    async createPurchaseOrder(req, res) {
        try {
            let order = req.body;

            const getLatestOrderIdResult = await OrderModel.getLatestOrderId('PUR');

            let newPurchaseOrderCode = 'PO001';
            
            //console.log(getLatestOrderIdResult[0].length);

            if(getLatestOrderIdResult[0].length > 0) {
                let latestOrderId = getLatestOrderIdResult[0];  //[ { orderCode: 'PO001' } ]

                let arrOrderCode = latestOrderId[0].orderCode.split("PO");

                order.orderCode = 'PO' + String(parseInt(arrOrderCode[1]) + 1).padStart(3, '0');
            }
            else {
                order.orderCode = newPurchaseOrderCode;
            }

            await OrderModel.createOrder(order);

            for (let od_idx = 0; od_idx < order.orderDetails.length; od_idx++) {
                
                order.orderDetails[od_idx].orderDetailCode = await orderController.generateOrderDetailCode();

                let order_detail = order.orderDetails[od_idx];
                order_detail.orderCode = order.orderCode;

                if(!order_detail.isItemExists) {
                    order_detail.itemCode = "TEMP";
                }

                await OrderModel.createOrderDetail(order_detail);

                // // Additional to get Supplier Details
                // let orderDetailContactDetails = await ContactModel.getContactByContactCode(order.orderDetails[od_idx].contactCode);

                // order.orderDetails[od_idx].contactDetails = orderDetailContactDetails[0];
            }

            // // Additional to get Order By Details
            // let orderByContactDetails = await ContactModel.getContactByContactCode(order.orderBy);

            // order.orderByContactDetails = orderByContactDetails[0];

            //console.log(order.orderDetails[0]);
            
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
                
                order.orderDetails[od_idx].orderDetailCode = await orderController.generateOrderDetailCode();

                let order_detail = order.orderDetails[od_idx];
                order_detail.orderCode = order.orderCode;

                if(!order_detail.isItemExists) {
                    order_detail.itemCode = "TEMP";
                }

                await OrderModel.createOrderDetail(order_detail);

                // // Additional to get Supplier Details
                // let orderDetailContactDetails = await ContactModel.getContactByContactCode(order.orderDetails[od_idx].contactCode);

                // order.orderDetails[od_idx].contactDetails = orderDetailContactDetails[0];
            }

            res.json(order);
          } catch (err) {
            res.status(400).json({ error: err.message });
          }
    },

    async generateOrderDetailCode() {
        let result;

        let getLatestOrderDetailIdResult = await OrderModel.getLatestOrderDetailId('PUR');

        let newPurchaseOrderDetailCode = 'PUR00001';

        if(getLatestOrderDetailIdResult[0].length > 0) {
            let latestOrderDetailId = getLatestOrderDetailIdResult[0];

            let arrOrderDetailCode = latestOrderDetailId[0].orderDetailCode.split("PUR");

            result = 'PUR' + String(parseInt(arrOrderDetailCode[1]) + 1).padStart(5, '0');
        }
        else {
            result = newPurchaseOrderDetailCode;
        }

        return result;
    },

    async getAllOrders(req, res) {
        try {
            let orderType = req.params.orderType;

            let [items] = await OrderModel.getAllOrders(orderType);

            // Additional to get Supplier Contact Details
            const updatedItems = await Promise.all(
                items.map(async (item) => {
                    let [supplierContactDetails] = await ContactModel.getContactByContactCode(item.contactCode);

                    let [orderDetails] = await OrderModel.getOrderDetails(item.orderCode);

                    let [statusDetails] = await StatusModel.getStatusByCodeAndType(item.status, 'purchase_order');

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
    },
    
};

module.exports = orderController;