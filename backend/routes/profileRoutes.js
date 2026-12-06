const router = require("express").Router();
const auth = require("../middleware/auth");
const { validateProfile } = require("../middleware/validate");
const c = require("../controllers/profileController");
router.use(auth);
router.get("/", c.getProfile);
router.put("/", validateProfile, c.updateProfile);
module.exports = router;
