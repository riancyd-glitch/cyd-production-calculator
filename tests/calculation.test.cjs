const assert = require('node:assert/strict');
const grossUp = (base, feePercent) => {
  if (feePercent < 0 || feePercent >= 100) throw new RangeError('Fee must be between 0 and 100%.');
  return base / (1 - feePercent / 100);
};
const sellingPrice = (totalCost, markupPercent) => totalCost * (1 + markupPercent / 100);
const targetMarginPrice = (totalCost, marginPercent) => {
  if (marginPercent < 0 || marginPercent >= 100) throw new RangeError('Margin must be between 0 and 100%.');
  return totalCost / (1 - marginPercent / 100);
};
assert.equal(sellingPrice(2_000_000, 2000), 42_000_000);
assert.equal(targetMarginPrice(2_000_000, 50), 4_000_000);
assert.ok(Math.abs(grossUp(1500, 8) - 1630.4347826086957) < 1e-9);
assert.ok(Math.abs(grossUp(1500, 8) * 0.92 - 1500) < 1e-9);
assert.throws(() => grossUp(1500, 100), RangeError);
console.log('Calculation checks passed: markup, target margin, and payment-fee gross-up.');
