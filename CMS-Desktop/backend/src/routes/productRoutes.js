const express = require("express");
const router = express.Router();
const productController = require("../controllers/productController");

router.post("/createProduct", productController.createProduct);
router.get("/getAllProducts", productController.getAllProducts);
router.get("/getProductsBySupplier/:supplierCode", productController.getProductsBySupplier);
router.put("/updateProductById/:productCode", productController.updateProductByCode);
router.delete("/deleteProductById/:productCode", productController.deleteProductByCode);

module.exports = router;
