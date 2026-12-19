const express = require('express');
const router = express.Router();
const {
  createCalculation,
  getCalculations,
  getCalculationById,
  deleteCalculation,
  getDashboardStats,
} = require('../controllers/calculationController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/stats', getDashboardStats);
router.route('/').get(getCalculations).post(createCalculation);
router.route('/:id').get(getCalculationById).delete(deleteCalculation);

module.exports = router;
