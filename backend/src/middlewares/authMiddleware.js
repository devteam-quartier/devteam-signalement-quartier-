const jwt = require("jsonwebtoken");

// Vérifier le token JWT
function verifierToken(req, res, next) {
  try {
    // Récupérer l'en-tête Authorization
    const authorization = req.headers.authorization;

    if (!authorization || !authorization.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Authentification requise"
      });
    }

    // Extraire le token
    const token = authorization.split(" ")[1];

    // Vérifier et décoder le token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Rendre les informations disponibles dans les routes suivantes
    req.utilisateur = decoded;

    next();

  } catch (error) {
    return res.status(401).json({
      message: "Token invalide ou expiré"
    });
  }
}

module.exports = verifierToken;