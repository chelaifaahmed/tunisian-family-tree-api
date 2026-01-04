const express = require('express');
const router = express.Router();
const { register, login, me, deleteAccount } = require('../controllers/auth.controller');
const authRequired = require('../middleware/authRequired');

router.post('/register', register);
router.post('/login', login);
router.get('/me', authRequired, me);
router.delete('/delete', authRequired, deleteAccount);

module.exports = router;
