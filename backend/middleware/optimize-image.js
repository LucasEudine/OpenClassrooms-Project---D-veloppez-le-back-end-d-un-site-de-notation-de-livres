const fs = require('fs/promises');
const path = require('path');
const sharp = require('sharp');

module.exports = async (req, res, next) => {
  if (!req.file) {
    return next();
  }

  try {
    const filename = `${path.parse(req.file.filename).name}.webp`;
    const outputPath = path.join(__dirname, '..', 'images', filename);

    await sharp(req.file.path)
      .resize({
        width: 800,
        height: 800,
        fit: 'inside',
        withoutEnlargement: true,
      })
      .webp({ quality: 80 })
      .toFile(outputPath);

    await fs.unlink(req.file.path);
    req.file.filename = filename;
    req.file.path = outputPath;

    next();
  } catch (error) {
    next(error);
  }
};
