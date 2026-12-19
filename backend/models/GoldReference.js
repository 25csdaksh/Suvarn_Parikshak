const mongoose = require('mongoose');

const goldReferenceSchema = new mongoose.Schema(
  {
    karat: {
      type: String,
      required: [true, 'Karat is required'],
      unique: true,
      trim: true,
      uppercase: true,
    },
    goldContent: {
      type: String,
      required: [true, 'Gold content is required'],
      trim: true,
    },
    minimumDensity: {
      type: Number,
      required: [true, 'Minimum density is required'],
      min: [0, 'Minimum density must be positive'],
    },
    maximumDensity: {
      type: Number,
      required: [true, 'Maximum density is required'],
      min: [0, 'Maximum density must be positive'],
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('GoldReference', goldReferenceSchema);
