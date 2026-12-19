const DEFAULT_GOLD_REFERENCES = [
  { karat: 'K24', goldContent: '1000/1000', minimumDensity: 19.13, maximumDensity: 19.51 },
  { karat: 'K22', goldContent: '916/1000', minimumDensity: 17.45, maximumDensity: 18.24 },
  { karat: 'K20', goldContent: '834/1000', minimumDensity: 16.03, maximumDensity: 17.11 },
  { karat: 'K18', goldContent: '750/1000', minimumDensity: 14.84, maximumDensity: 16.12 },
  { karat: 'K14', goldContent: '584/1000', minimumDensity: 12.91, maximumDensity: 14.44 },
  { karat: 'K10', goldContent: '417/1000', minimumDensity: 11.42, maximumDensity: 13.09 },
];

/**
 * Validates calculation inputs and throws a descriptive error if invalid.
 */
function validateCalculationInputs({ normalWeight, submergedWeight, dieselDensity }) {
  const nw = Number(normalWeight);
  const sw = Number(submergedWeight);
  const dd = Number(dieselDensity);

  if (!Number.isFinite(nw) || nw <= 0) {
    throw new Error('Normal weight must be a positive number greater than zero.');
  }

  if (!Number.isFinite(sw) || sw <= 0) {
    throw new Error('Submerged diesel weight must be a positive number greater than zero.');
  }

  if (!Number.isFinite(dd) || dd <= 0) {
    throw new Error('Diesel density must be a positive configured value greater than zero.');
  }

  if (sw >= nw) {
    throw new Error('Submerged diesel weight must be strictly lower than normal weight.');
  }

  return { nw, sw, dd };
}

/**
 * Calculates gold density using the hydrostatic density formula with full floating-point precision:
 * Weight Loss = W_air - W_diesel
 * Gold Density = (W_air / Weight Loss) * rho_diesel
 */
function calculateGoldDensity({ normalWeight, submergedWeight, dieselDensity }, references = DEFAULT_GOLD_REFERENCES) {
  const { nw, sw, dd } = validateCalculationInputs({ normalWeight, submergedWeight, dieselDensity });

  const weightLoss = nw - sw;
  const calculatedDensity = (nw / weightLoss) * dd;

  // Compare unrounded density against every reference range (inclusive)
  const matchedCandidates = references.filter(
    (ref) => calculatedDensity >= ref.minimumDensity && calculatedDensity <= ref.maximumDensity
  );

  let matchingStatus = 'NO_MATCH';
  let matchedKarat = 'NO MATCH';
  let goldContent = 'N/A';

  if (matchedCandidates.length === 1) {
    matchingStatus = 'EXACT_MATCH';
    matchedKarat = matchedCandidates[0].karat;
    goldContent = matchedCandidates[0].goldContent;
  } else if (matchedCandidates.length > 1) {
    matchingStatus = 'AMBIGUOUS_MATCH';
    matchedKarat = matchedCandidates.map((c) => c.karat).join(' / ');
    goldContent = matchedCandidates.map((c) => `${c.karat}: ${c.goldContent}`).join(' | ');
  }

  return {
    normalWeight: nw,
    submergedWeight: sw,
    weightLoss,
    dieselDensity: dd,
    calculatedDensity,
    matchedKarat,
    goldContent,
    matchingStatus,
    matchedCandidates: matchedCandidates.map((c) => ({
      karat: c.karat,
      goldContent: c.goldContent,
      minimumDensity: c.minimumDensity,
      maximumDensity: c.maximumDensity,
    })),
  };
}

module.exports = {
  DEFAULT_GOLD_REFERENCES,
  validateCalculationInputs,
  calculateGoldDensity,
};
