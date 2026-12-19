const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { DIESEL_DENSITY, calculateGoldDensity } = require('../services/calculationService');

describe('Suvarn_Parikshak Gold Purity Calculation Engine (Fixed Diesel Density 0.84)', () => {
  it('1. Fixed DIESEL_DENSITY is 0.84 and valid weights calculate full-precision density', () => {
    assert.equal(DIESEL_DENSITY, 0.84);
    const res = calculateGoldDensity({ normalWeight: 20, submergedWeight: 19.06 });
    assert.equal(res.dieselDensity, 0.84);
    assert.equal(res.weightLoss, 20 - 19.06);
    const expected = (20 / (20 - 19.06)) * 0.84;
    assert.equal(res.calculatedDensity, expected);
    assert.equal(res.matchingStatus, 'EXACT_MATCH');
    assert.equal(res.matchedKarat, 'K22');
  });

  it('2. Zero normal weight is rejected', () => {
    assert.throws(
      () => calculateGoldDensity({ normalWeight: 0, submergedWeight: 5 }),
      /Normal weight must be a positive number/
    );
  });

  it('3. Zero submerged weight is rejected', () => {
    assert.throws(
      () => calculateGoldDensity({ normalWeight: 10, submergedWeight: 0 }),
      /Submerged diesel weight must be a positive number/
    );
  });

  it('4. Submerged weight greater than normal weight is rejected', () => {
    assert.throws(
      () => calculateGoldDensity({ normalWeight: 10, submergedWeight: 10.5 }),
      /strictly lower than normal weight/
    );
  });

  it('5. Equal normal and submerged weight is rejected', () => {
    assert.throws(
      () => calculateGoldDensity({ normalWeight: 10, submergedWeight: 10 }),
      /strictly lower than normal weight/
    );
  });

  it('6. K24 range matching (19.13 - 19.51)', () => {
    const sw = 20 - (20 * DIESEL_DENSITY) / 19.3;
    const res = calculateGoldDensity({ normalWeight: 20, submergedWeight: sw });
    assert.equal(res.matchingStatus, 'EXACT_MATCH');
    assert.equal(res.matchedKarat, 'K24');
  });

  it('7. K22 range matching (17.45 - 18.24)', () => {
    const sw = 20 - (20 * DIESEL_DENSITY) / 17.85;
    const res = calculateGoldDensity({ normalWeight: 20, submergedWeight: sw });
    assert.equal(res.matchingStatus, 'EXACT_MATCH');
    assert.equal(res.matchedKarat, 'K22');
  });

  it('8. K20 range matching (16.03 - 17.11)', () => {
    const sw = 20 - (20 * DIESEL_DENSITY) / 16.5;
    const res = calculateGoldDensity({ normalWeight: 20, submergedWeight: sw });
    assert.equal(res.matchingStatus, 'EXACT_MATCH');
    assert.equal(res.matchedKarat, 'K20');
  });

  it('9. K18 range matching (14.84 - 16.12)', () => {
    const sw = 20 - (20 * DIESEL_DENSITY) / 15.5;
    const res = calculateGoldDensity({ normalWeight: 20, submergedWeight: sw });
    assert.equal(res.matchingStatus, 'EXACT_MATCH');
    assert.equal(res.matchedKarat, 'K18');
  });

  it('10. K14 range matching (12.91 - 14.44, non-overlapping portion)', () => {
    const sw = 20 - (20 * DIESEL_DENSITY) / 13.8;
    const res = calculateGoldDensity({ normalWeight: 20, submergedWeight: sw });
    assert.equal(res.matchingStatus, 'EXACT_MATCH');
    assert.equal(res.matchedKarat, 'K14');
  });

  it('11. K10 range matching (11.42 - 13.09, non-overlapping portion)', () => {
    const sw = 20 - (20 * DIESEL_DENSITY) / 12.1;
    const res = calculateGoldDensity({ normalWeight: 20, submergedWeight: sw });
    assert.equal(res.matchingStatus, 'EXACT_MATCH');
    assert.equal(res.matchedKarat, 'K10');
  });

  it('12. K10/K14 overlapping range (12.91 - 13.09) returns AMBIGUOUS_MATCH', () => {
    const sw = 20 - (20 * DIESEL_DENSITY) / 13.0;
    const res = calculateGoldDensity({ normalWeight: 20, submergedWeight: sw });
    assert.equal(res.matchingStatus, 'AMBIGUOUS_MATCH');
    const karats = res.matchedCandidates.map((c) => c.karat).sort();
    assert.deepEqual(karats, ['K10', 'K14']);
  });

  it('13. No matching density returns NO_MATCH', () => {
    const sw = 20 - (20 * DIESEL_DENSITY) / 8.5;
    const res = calculateGoldDensity({ normalWeight: 20, submergedWeight: sw });
    assert.equal(res.matchingStatus, 'NO_MATCH');
    assert.equal(res.matchedKarat, 'NO MATCH');
    assert.equal(res.matchedCandidates.length, 0);
  });

  it('14. Always uses fixed 0.84 even if an external dieselDensity property is passed', () => {
    const res = calculateGoldDensity({ normalWeight: 20, submergedWeight: 19, dieselDensity: 0.99 });
    assert.equal(res.dieselDensity, 0.84);
    assert.equal(res.calculatedDensity, 20 * 0.84);
  });

  it('15. Example: Normal=10g, Submerged=9.48g -> WeightLoss=0.52, Density=16.153846... (K20 - 834/1000)', () => {
    const res = calculateGoldDensity({ normalWeight: 10, submergedWeight: 9.48 });
    assert.ok(Math.abs(res.weightLoss - 0.52) < 1e-12);
    assert.ok(Math.abs(res.calculatedDensity - (10 / 0.52) * 0.84) < 1e-12);
    assert.equal(res.dieselDensity, 0.84);
    assert.equal(res.matchingStatus, 'EXACT_MATCH');
    assert.equal(res.matchedKarat, 'K20');
    assert.equal(res.goldContent, '834/1000');
  });
});
