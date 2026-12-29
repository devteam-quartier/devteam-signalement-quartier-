const router = require("express").Router();
const c = require("../controllers/serviceController");

router.use(require("../middlewares/authMiddleware"), require("../middlewares/adminMiddleware"));
router.get("/", c.lister);
router.post("/", c.ajouter);
router.put("/:id", c.modifier);
router.delete("/:id", c.supprimer);

module.exports = router;
