const express = require("express");
const router = express.Router();
const multer = require("multer");
const emailController = require("../controllers/Common/emailController");
const imageController = require("../controllers/imageController");

// Use memory storage for email attachment (so we can use buffer directly)
const upload = multer({ dest: "assets/images/chunk_uploads/" });

// Image routes
router.post("/images/uploadImage", upload.single("chunk"), imageController.uploadImageChunk);
router.get("/images/getImage", imageController.getImage);

// Email route
router.post("/email/send", upload.single("attachment"), emailController.sendEmail);

module.exports = router;
