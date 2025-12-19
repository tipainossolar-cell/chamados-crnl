const multer = require("multer");
const path = require("path");

// pasta onde os arquivos serão salvos
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },

  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const name = `msg-${Date.now()}${ext}`;
    cb(null, name);
  }
});

// aceitar apenas imagens
function fileFilter(req, file, cb) {
  if (file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new Error("Apenas imagens são permitidas!"));
  }
}

module.exports = multer({
  storage,
  fileFilter
});
