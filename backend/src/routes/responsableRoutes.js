const express = require("express");
const router = express.Router();
const verifierToken = require("../middlewares/authMiddleware");
const verifierResponsable = require("../middlewares/responsableMiddleware");
const responsable = require("../controllers/responsableController");

// Toutes les routes de cet espace nécessitent un JWT valide et le rôle RESPONSABLE.
router.use(verifierToken, verifierResponsable);

router.get("/signalements", responsable.listerSignalements);
router.get("/services", responsable.listerServices);
router.post("/signalements/:id/affecter", responsable.affecterSignalement);
router.get("/statistiques", responsable.statistiques);
router.get("/suivi", responsable.suivi);
router.get("/notifications", responsable.listerNotifications);
router.patch("/notifications/lues", responsable.marquerNotificationsLues);

module.exports = router;
