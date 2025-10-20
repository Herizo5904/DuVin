const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
  destination: 'uploads/', // Dossier pour enregistrer les images
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + '-' + file.originalname;
    cb(null, uniqueName);
  },
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext !== '.jpg' && ext !== '.jpeg' && ext !== '.png') {
      return cb(new Error('Seules les images sont autorisées'));
    }
    cb(null, true);
  },
});

module.exports = upload;
 