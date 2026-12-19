const express = require('express');
const router = express.Router();
const { getReferences, updateReference } = require('../controllers/referenceController');
const { protect, requireAdmin } = require('../middleware/authMiddleware');

router.get('/', protect, getReferences);
router.put('/:id', protect, requireAdmin, updateReference);

module.exports = router;
