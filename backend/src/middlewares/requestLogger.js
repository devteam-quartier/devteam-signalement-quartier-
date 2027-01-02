module.exports = (req, res, next) => {
  const debut = Date.now();
  const chemin = req.originalUrl.split("?")[0];

  res.on("finish", () => {
    console.log(
      `${new Date().toISOString()} ${req.method} ${chemin} ${res.statusCode} ${Date.now() - debut}ms`
    );
  });

  next();
};