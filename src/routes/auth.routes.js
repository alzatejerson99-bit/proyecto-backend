const express = require('express');
const router = express.Router();

const authController = require('../controllers/auth.controller');


// RUTA DE LOGIN
router.post('/auth/login', authController.login);


module.exports = router;