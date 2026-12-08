const express = require('express');
const controller = require('../controllers/doctorController');

const router = express.Router();
router.get('/', controller.listDoctors);
router.get('/:id', controller.getDoctor);
router.get('/:id/slots', controller.getSlots);

module.exports = router;
