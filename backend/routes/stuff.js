const express = require('express');
const stuffCtrl = require('../controllers/stuff');
const auth = require('../middleware/auth');
const router = express.Router();
const multer = require('../middleware/multer-config');
const optimizeImage = require('../middleware/optimize-image');

router.post('/', auth, multer, optimizeImage, stuffCtrl.createBook);
router.put('/:id', auth, multer, optimizeImage, stuffCtrl.modifyBook);
router.delete('/:id', auth,  stuffCtrl.deleteBook);
router.get('/:id',  stuffCtrl.getOneBook);
router.get('/',  stuffCtrl.getAllBooks);

module.exports = router;

/* /api/books */