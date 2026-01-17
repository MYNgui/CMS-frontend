const fs = require("fs");
const path = require("path");
const { dirname } = require("path");
const rootDir = dirname(process.argv[1]);

const imageModel = {
  saveChunk(uploadId, chunkIndex, tempPath, directory) {
    const uploadDir = path.join("assets/images", directory, uploadId);
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const chunkDestination = path.join(uploadDir, `chunk-${chunkIndex}`);
    fs.renameSync(tempPath, chunkDestination);
  },

  async assembleChunks(uploadId, totalChunks, directory) {
    const uploadDir = path.join("assets/images", directory, uploadId);
    const fileName = `${uploadId}.jpg`;
    const finalFilePath = path.join("assets/images", directory, fileName);
    const writeStream = fs.createWriteStream(finalFilePath);

    for (let i = 0; i < totalChunks; i++) {
      const chunkPath = path.join(uploadDir, `chunk-${i}`);
      const chunkData = fs.readFileSync(chunkPath);
      writeStream.write(chunkData);
      fs.unlinkSync(chunkPath);
    }

    writeStream.end();
    fs.rmdirSync(uploadDir); // Cleanup

    return { fileName, filePath: finalFilePath };
  },

  getUploadedChunks(uploadId, directory) {
    const uploadDir = path.join("assets/images", directory, uploadId);
    return fs.existsSync(uploadDir) ? fs.readdirSync(uploadDir) : [];
  },

  getImagePath(filePath) {
    return path.join(rootDir, filePath);
  }
};

module.exports = imageModel;
