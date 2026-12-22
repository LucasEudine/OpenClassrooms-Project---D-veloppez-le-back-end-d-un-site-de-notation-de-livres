const experss = require('express');
const router = experss.Router();
const userCtrl = require('../controllers/user');

router.post('/signup', userCtrl.signup);
router.post('/login', userCtrl.login)

module.exports = router;