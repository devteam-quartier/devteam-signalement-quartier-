/** Autorise uniquement les comptes dont le JWT porte le rôle RESPONSABLE. */
function verifierResponsable(req, res, next) {
  if (!req.utilisateur || req.utilisateur.nom_role !== "RESPONSABLE") {
    return res.status(403).json({ message: "Accès réservé au Responsable." });
  }
  next();
}

module.exports = verifierResponsable;
