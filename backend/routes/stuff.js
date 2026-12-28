const express = require('express');
const stuffCtrl = require('../controllers/stuff');
const auth = require('../middleware/auth');
const router = express.Router();

router.post('/', auth, stuffCtrl.createBook);
router.put('/:id', auth, stuffCtrl.modifyBook);
router.delete('/:id', auth,  stuffCtrl.deleteBook);
router.get('/:id',  stuffCtrl.getOneBook);
router.get('/',  stuffCtrl.getAllBooks);

module.exports = router;

/* /api/books */