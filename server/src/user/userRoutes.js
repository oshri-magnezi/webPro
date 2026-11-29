const express = require('express');
const router = express.Router();
const userController = require('./userController');
const { requireAuth, requireAdmin } = require('../middlewares/auth');

// Public
router.post('/', userController.createUser);          // sign up
router.post('/sign-in', userController.signIn);       // sign in with email + password
router.post('/google', userController.googleAuth);    // sign in / sign up with Google

// Logged-in user
router.get('/me', requireAuth, userController.getMe);

// Admin only
router.get('/', requireAuth, requireAdmin, userController.getAllUsers);
router.get('/:id', requireAuth, requireAdmin, userController.getUserById);
router.put('/:id', requireAuth, requireAdmin, userController.updateUser);
router.delete('/:id', requireAuth, requireAdmin, userController.deleteUser);

module.exports = router;
