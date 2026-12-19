const GoldReference = require('../models/GoldReference');

exports.getReferences = async (req, res, next) => {
  try {
    const references = await GoldReference.find().sort({ minimumDensity: -1 }).lean();
    res.json(references);
  } catch (error) {
    next(error);
  }
};

exports.updateReference = async (req, res, next) => {
  try {
    const { karat, goldContent, minimumDensity, maximumDensity } = req.body;
    const minD = Number(minimumDensity);
    const maxD = Number(maximumDensity);

    if (!Number.isFinite(minD) || !Number.isFinite(maxD) || minD <= 0 || maxD <= 0 || minD >= maxD) {
      return res.status(400).json({
        message: 'Minimum density and maximum density must be positive numbers with minimum < maximum.',
      });
    }

    const updated = await GoldReference.findByIdAndUpdate(
      req.params.id,
      {
        ...(karat && { karat: karat.trim().toUpperCase() }),
        ...(goldContent && { goldContent: goldContent.trim() }),
        minimumDensity: minD,
        maximumDensity: maxD,
      },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ message: 'Gold reference record not found.' });
    }

    res.json(updated);
  } catch (error) {
    next(error);
  }
};
