const express = require("express");
const router = express.Router();
const cityController = require("../controllers/cityController");

router.get("/getAllCities", cityController.getAllCities);
router.get("/getAllCitiesByState/:stateCode", cityController.getCitiesByState);

module.exports = router;
