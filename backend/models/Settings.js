const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema(
  {
    appName: {
      type: String,
      default: 'Suvarn_Parikshak',
      trim: true,
    },
    dieselDensity: {
      type: Number,
      default: null, // Never silently assume an unverified density value
    },
    weightUnit: {
      type: String,
      enum: ['g', 'mg'],
      default: 'g',
    },
    densityPrecision: {
      type: Number,
      min: 1,
      max: 6,
      default: 2,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Settings', settingsSchema);
