const imageModel = require("../models/imageModel");

const imageController = {
  async uploadImageChunk(req, res) {
    const { uploadId, chunkIndex, totalChunks, directory } = req.body;
    const tempPath = req.file.path;

    try {
      imageModel.saveChunk(uploadId, chunkIndex, tempPath, directory);
      const uploadedChunks = imageModel.getUploadedChunks(uploadId, directory);

      if (uploadedChunks.length === parseInt(totalChunks)) {
        const { fileName, filePath } = await imageModel.assembleChunks(uploadId, totalChunks, directory);

        return res.json({
          message: "File reassembled and uploaded successfully",
          fileName,
          filePath,
        });
      }

      return res.json({ message: `Chunk ${chunkIndex} uploaded successfully` });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  },

  async getImage(req, res) {
    const { filePath } = req.query;

    if (!filePath) {
      return res.status(400).json({ error: "filePath parameter is required" });
    }

    const fullPath = await imageModel.getImagePath(filePath);

    if (require("fs").existsSync(fullPath)) {
      res.sendFile(fullPath);
    } else {
      res.status(404).json({ error: "File not found" });
    }
  },
};

module.exports = imageController;
