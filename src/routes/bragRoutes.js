const express = require('express');
const router = express.Router();
const bragController = require('../controllers/bragController');

router.get('/', bragController.getAll);
router.post('/', bragController.create);
router.put('/:id', bragController.update);
router.delete('/:id', bragController.remove);

module.exports = router;
