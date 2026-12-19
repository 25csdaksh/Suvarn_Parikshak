const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { calculateGoldDensity } = require('../services/calculationService');

describe('Suvarn_Parikshak Gold Purity Calculation Engine', () => {
  const DIESEL = 0.83;

  it('1. Valid normal and submerged weight calculates full-precision density', () => {
    const res = calculateGoldDensity({ normalWeight: 20, submergedWeight: 19.07, dieselDensity: DIESEL });
    assert.equal(res.weightLoss, 20 - 19.07);
    const expected = (20 / (20 - 19.07)) * DIESEL;
    assert.equal(res.calculatedDensity, expected);
    assert.equal(res.matchingStatus, 'EXACT_MATCH');
    assert.equal(res.matchedKarat, 'K22');
  });

  it('2. Zero normal weight is rejected', () => {
    assert.throws(
      () => calculateGoldDensity({ normalWeight: 0, submergedWeight: 5, dieselDensity: DIESEL }),
      /Normal weight must be a positive number/
    );
  });

  it('3. Zero submerged weight is rejected', () => {
    assert.throws(
      () => calculateGoldDensity({ normalWeight: 10, submergedWeight: 0, dieselDensity: DIESEL }),
      /Submerged diesel weight must be a positive number/
    );
  });

  it('4. Submerged weight greater than normal weight is rejected', () => {
    assert.throws(
      () => calculateGoldDensity({ normalWeight: 10, submergedWeight: 10.5, dieselDensity: DIESEL }),
      /strictly lower than normal weight/
    );
  });

  it('5. Equal normal and submerged weight is rejected', () => {
    assert.throws(
      () => calculateGoldDensity({ normalWeight: 10, submergedWeight: 10, dieselDensity: DIESEL }),
      /strictly lower than normal weight/
    );
  });

  it('6. K24 range matching (19.13 - 19.51)', () => {
    // Target density ~19.30 -> W_air=20, W_diesel = 20 - (20 * 0.83 / 19.30) = 19.139896...
    const sw = 20 - (20 * DIESEL) / 19.3;
    const res = calculateGoldDensity({ normalWeight: 20, submergedWeight: sw, dieselDensity: DIESEL });
    assert.equal(res.matchingStatus, 'EXACT_MATCH');
    assert.equal(res.matchedKarat, 'K24');
  });

  it('7. K22 range matching (17.45 - 18.24)', () => {
    const sw = 20 - (20 * DIESEL) / 17.85;
    const res = calculateGoldDensity({ normalWeight: 20, submergedWeight: sw, dieselDensity: DIESEL });
    assert.equal(res.matchingStatus, 'EXACT_MATCH');
    assert.equal(res.matchedKarat, 'K22');
  });

  it('8. K20 range matching (16.03 - 17.11)', () => {
    const sw = 20 - (20 * DIESEL) / 16.5;
    const res = calculateGoldDensity({ normalWeight: 20, submergedWeight: sw, dieselDensity: DIESEL });
    assert.equal(res.matchingStatus, 'EXACT_MATCH');
    assert.equal(res.matchedKarat, 'K20');
  });

  it('9. K18 range matching (14.84 - 16.12)', () => {
    const sw = 20 - (20 * DIESEL) / 15.5;
    const res = calculateGoldDensity({ normalWeight: 20, submergedWeight: sw, dieselDensity: DIESEL });
    assert.equal(res.matchingStatus, 'EXACT_MATCH');
    assert.equal(res.matchedKarat, 'K18');
  });

  it('10. K14 range matching (12.91 - 14.44, non-overlapping portion)', () => {
    const sw = 20 - (20 * DIESEL) / 13.8;
    const res = calculateGoldDensity({ normalWeight: 20, submergedWeight: sw, dieselDensity: DIESEL });
    assert.equal(res.matchingStatus, 'EXACT_MATCH');
    assert.equal(res.matchedKarat, 'K14');
  });

  it('11. K10 range matching (11.42 - 13.09, non-overlapping portion)', () => {
    const sw = 20 - (20 * DIESEL) / 12.1;
    const res = calculateGoldDensity({ normalWeight: 20, submergedWeight: sw, dieselDensity: DIESEL });
    assert.equal(res.matchingStatus, 'EXACT_MATCH');
    assert.equal(res.matchedKarat, 'K10');
  });

  it('12. K10/K14 overlapping range (12.91 - 13.09) returns AMBIGUOUS_MATCH', () => {
    const sw = 20 - (20 * DIESEL) / 13.0;
    const res = calculateGoldDensity({ normalWeight: 20, submergedWeight: sw, dieselDensity: DIESEL });
    assert.equal(res.matchingStatus, 'AMBIGUOUS_MATCH');
    const karats = res.matchedCandidates.map((c) => c.karat).sort();
    assert.deepEqual(karats, ['K10', 'K14']);
  });

  it('13. No matching density returns NO_MATCH', () => {
    const sw = 20 - (20 * DIESEL) / 8.5;
    const res = calculateGoldDensity({ normalWeight: 20, submergedWeight: sw, dieselDensity: DIESEL });
    assert.equal(res.matchingStatus, 'NO_MATCH');
    assert.equal(res.matchedKarat, 'NO MATCH');
    assert.equal(res.matchedCandidates.length, 0);
  });

  it('14. Diesel density configuration changes affect calculated density proportionally', () => {
    const res1 = calculateGoldDensity({ normalWeight: 20, submergedWeight: 19, dieselDensity: 0.82 });
    const res2 = calculateGoldDensity({ normalWeight: 20, submergedWeight: 19, dieselDensity: 0.85 });
    assert.notEqual(res1.calculatedDensity, res2.calculatedDensity);
    assert.equal(res1.calculatedDensity, 20 * 0.82);
    assert.equal(res2.calculatedDensity, 20 * 0.85);
  });
});
