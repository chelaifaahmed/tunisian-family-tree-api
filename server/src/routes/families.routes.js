const express = require('express');
const router = express.Router();
const authRequired = require('../middleware/authRequired');
const requireRole = require('../middleware/requireRole');
const { getMyFamily, updateMyFamily, deleteMyFamily, getFamilyStats } = require('../controllers/families.controller');

router.get('/stats', getFamilyStats);
router.get('/me', authRequired, getMyFamily);
router.patch('/me', authRequired, requireRole(['ADMIN']), updateMyFamily);
router.delete('/me', authRequired, requireRole(['ADMIN']), deleteMyFamily);

module.exports = router;
