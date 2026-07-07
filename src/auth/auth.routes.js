const express = require('express');
const authController = require('./auth.controller');
const { requireAuth } = require('../middlewares/auth');

const router = express.Router();

router.post('/register', authController.register);
router.post('/login', authController.login);
router.get('/profile', requireAuth, authController.getProfile);
router.put('/preferences', requireAuth, authController.updatePreferences);

module.exports = router;
