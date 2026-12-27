const express = require("express");
const router = express.Router();

const verifierToken = require("../middlewares/authMiddleware");
const verifierModerateur = require("../middlewares/moderateurMiddleware");
const reports = require("../controllers/moderationController");
const contenus = require("../controllers/contenuController");
const communaute = require("../controllers/communauteController");

// Toutes les routes sont réservées aux modérateurs
router.use(verifierToken, verifierModerateur);

router.get("/tableau-de-bord", reports.tableauDeBord);
router.get("/signalements", reports.listerSignalements);
router.get("/signalements/:id", reports.detail);
router.post("/signalements/:id/valider", reports.valider);
router.post("/signalements/:id/rejeter", reports.rejeter);
router.post("/signalements/:id/precisions", reports.demanderPrecisions);
router.post("/signalements/:id/supprimer", reports.supprimer);
router.get("/photos", reports.photos);
router.post("/photos/:id", reports.traiterPhoto);

router.get("/commentaires", contenus.commentaires);
router.post("/commentaires/:id", contenus.traiterCommentaire);
router.get("/denonciations", contenus.denonciations);
router.post("/denonciations/:ref", contenus.traiterDenonciation);
router.get("/doublons", contenus.doublons);
router.post("/doublons/:id", contenus.traiterDoublon);

router.get("/historique", communaute.historique);
router.get("/notifications", communaute.notifications);
router.patch("/notifications/lire-tout", communaute.toutLire);
router.patch("/notifications/:id/lue", communaute.marquerLue);

module.exports = router;
