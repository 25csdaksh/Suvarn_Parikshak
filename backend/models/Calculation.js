const mongoose = require('mongoose');

const calculationSchema = new mongoose.Schema(
  {
    normalWeight: {
      type: Number,
      required: [true, 'Normal weight is required'],
    },
    submergedWeight: {
      type: Number,
      required: [true, 'Submerged weight is required'],
    },
    weightLoss: {
      type: Number,
      required: [true, 'Weight loss is required'],
    },
    dieselDensity: {
      type: Number,
      required: [true, 'Diesel density is required'],
    },
    calculatedDensity: {
      type: Number,
      required: [true, 'Calculated density is required'],
    },
    matchedKarat: {
      type: String,
      required: [true, 'Matched karat is required'],
    },
    goldContent: {
      type: String,
      default: 'N/A',
    },
    matchingStatus: {
      type: String,
      enum: ['EXACT_MATCH', 'AMBIGUOUS_MATCH', 'NO_MATCH'],
      required: [true, 'Matching status is required'],
    },
    matchedCandidates: [
      {
        karat: String,
        goldContent: String,
        minimumDensity: Number,
        maximumDensity: Number,
      },
    ],
    notes: {
      type: String,
      trim: true,
      maxlength: 500,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

module.exports = mongoose.model('Calculation', calculationSchema);
