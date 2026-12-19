const Calculation = require('../models/Calculation');
const GoldReference = require('../models/GoldReference');
const Settings = require('../models/Settings');
const { calculateGoldDensity } = require('../services/calculationService');

exports.createCalculation = async (req, res, next) => {
  try {
    const { normalWeight, submergedWeight, dieselDensity: bodyDieselDensity, notes } = req.body;

    // Use provided dieselDensity or fall back to configured Settings value (never silently assume an unverified value)
    let dieselDensity = bodyDieselDensity;
    if (dieselDensity === undefined || dieselDensity === null || dieselDensity === '') {
      const settings = await Settings.findOne();
      if (!settings || settings.dieselDensity === null || settings.dieselDensity === undefined) {
        return res.status(400).json({
          message: 'Diesel density is not configured. Please enter a measured diesel density or configure it in Settings.',
        });
      }
      dieselDensity = settings.dieselDensity;
    }

    const references = await GoldReference.find().sort({ minimumDensity: -1 }).lean();
    const result = calculateGoldDensity(
      { normalWeight, submergedWeight, dieselDensity },
      references.length > 0 ? references : undefined
    );

    const saved = await Calculation.create({
      ...result,
      notes: notes ? String(notes).trim() : undefined,
      createdBy: req.user._id,
    });

    res.status(201).json(saved);
  } catch (error) {
    if (
      error.message.includes('Normal weight') ||
      error.message.includes('Submerged') ||
      error.message.includes('Diesel density')
    ) {
      return res.status(400).json({ message: error.message });
    }
    next(error);
  }
};

exports.getCalculations = async (req, res, next) => {
  try {
    const { search, karat, startDate, endDate, status } = req.query;
    const filter = {};

    if (karat && karat !== 'ALL') {
      filter.matchedKarat = { $regex: karat, $options: 'i' };
    }

    if (status && status !== 'ALL') {
      filter.matchingStatus = status;
    }

    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) {
        filter.createdAt.$gte = new Date(startDate);
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        filter.createdAt.$lte = end;
      }
    }

    if (search && search.trim()) {
      const q = search.trim();
      filter.$or = [
        { matchedKarat: { $regex: q, $options: 'i' } },
        { notes: { $regex: q, $options: 'i' } },
      ];
    }

    const calculations = await Calculation.find(filter)
      .sort({ createdAt: -1 })
      .populate('createdBy', 'name email')
      .lean();

    res.json(calculations);
  } catch (error) {
    next(error);
  }
};

exports.getCalculationById = async (req, res, next) => {
  try {
    const calc = await Calculation.findById(req.params.id).populate('createdBy', 'name email').lean();
    if (!calc) {
      return res.status(404).json({ message: 'Calculation record not found.' });
    }
    res.json(calc);
  } catch (error) {
    next(error);
  }
};

exports.deleteCalculation = async (req, res, next) => {
  try {
    const calc = await Calculation.findByIdAndDelete(req.params.id);
    if (!calc) {
      return res.status(404).json({ message: 'Calculation record not found.' });
    }
    res.json({ message: 'Calculation record deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

exports.getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalCalculations,
      k24Count,
      k22Count,
      k18Count,
      noMatchCount,
      recentCalculations,
      allForDistribution,
    ] = await Promise.all([
      Calculation.countDocuments(),
      Calculation.countDocuments({ matchedKarat: 'K24' }),
      Calculation.countDocuments({ matchedKarat: 'K22' }),
      Calculation.countDocuments({ matchedKarat: 'K18' }),
      Calculation.countDocuments({ matchingStatus: 'NO_MATCH' }),
      Calculation.find().sort({ createdAt: -1 }).limit(6).lean(),
      Calculation.find({}, 'matchedKarat matchingStatus createdAt').lean(),
    ]);

    // Purity distribution
    const distributionMap = {};
    allForDistribution.forEach((item) => {
      const key = item.matchedKarat || 'NO MATCH';
      distributionMap[key] = (distributionMap[key] || 0) + 1;
    });
    const purityDistribution = Object.entries(distributionMap).map(([name, value]) => ({
      name,
      value,
    }));

    // Daily calculation statistics (last 14 days)
    const dailyMap = {};
    allForDistribution.forEach((item) => {
      const day = new Date(item.createdAt).toISOString().split('T')[0];
      dailyMap[day] = (dailyMap[day] || 0) + 1;
    });
    const dailyStats = Object.entries(dailyMap)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-14)
      .map(([date, count]) => ({ date, count }));

    res.json({
      totalCalculations,
      k24Count,
      k22Count,
      k18Count,
      noMatchCount,
      recentCalculations,
      purityDistribution,
      dailyStats,
    });
  } catch (error) {
    next(error);
  }
};
