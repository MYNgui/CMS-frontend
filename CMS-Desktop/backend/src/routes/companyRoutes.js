const express = require("express");
const router = express.Router();
const companyController = require("../controllers/companyController");

router.post("/createCompany", companyController.createCompany);
router.get("/getAllCompanies", companyController.getAllCompanies);
router.get("/getCompanyByCode/:companyCode", companyController.getCompanyByCode);
router.put("/updateCompany/:companyCode", companyController.updateCompany);

module.exports = router;
