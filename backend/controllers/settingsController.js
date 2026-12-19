const Settings = require('../models/Settings');

exports.getSettings = async (req, res, next) => {
  try {
    let settings = await Settings.findOne().lean();
    if (!settings) {
      settings = await Settings.create({
        appName: 'Suvarn_Parikshak',
        dieselDensity: null,
        weightUnit: 'g',
        densityPrecision: 2,
      });
    }
    res.json(settings);
  } catch (error) {
    next(error);
  }
};

exports.updateSettings = async (req, res, next) => {
  try {
    const { appName, dieselDensity, weightUnit, densityPrecision } = req.body;

    if (dieselDensity !== null && dieselDensity !== undefined && dieselDensity !== '') {
      const dd = Number(dieselDensity);
      if (!Number.isFinite(dd) || dd <= 0) {
        return res.status(400).json({ message: 'Diesel density must be a positive number.' });
      }
    }

    let settings = await Settings.findOne();
    if (!settings) {
      settings = new Settings();
    }

    if (appName !== undefined && appName.trim()) {
      settings.appName = appName.trim();
    }
    if (dieselDensity !== undefined) {
      settings.dieselDensity =
        dieselDensity === null || dieselDensity === '' ? null : Number(dieselDensity);
    }
    if (weightUnit !== undefined) {
      settings.weightUnit = weightUnit;
    }
    if (densityPrecision !== undefined) {
      settings.densityPrecision = Number(densityPrecision);
    }

    await settings.save();
    res.json(settings);
  } catch (error) {
    next(error);
  }
};
