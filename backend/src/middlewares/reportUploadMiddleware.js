
const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Dossier réservé aux photos des signalements
const dossierUploads = path.join(
  __dirname,
  "../../uploads/signalements"
);

fs.mkdirSync(dossierUploads, { recursive: true });

const stockage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, dossierUploads);
  },

  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();

    const nomFichier =
      `signalement-${Date.now()}-${Math.round(Math.random() * 1E9)}${extension}`;

    cb(null, nomFichier);
  }
});

const filtreFichier = (req, file, cb) => {
  const typesAutorises = [
    "image/jpeg",
    "image/png",
    "image/webp"
  ];

  if (typesAutorises.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Format accepté : JPG, PNG ou WEBP."));
  }
};

const upload = multer({
  storage: stockage,
  fileFilter: filtreFichier,
  limits: {
    fileSize: 5 * 1024 * 1024
  }
});

module.exports = upload;
