"use strict";

const RATE_SCALE = 10000;

function compareDiscounts(subtotalCents, fixedCents, percentBasisPoints) {
  const fixedSavings = Math.min(subtotalCents, fixedCents);
  const percentSavings = Math.round(subtotalCents * percentBasisPoints / RATE_SCALE);

  return {
    fixedSavings,
    percentSavings,
    fixedSubtotal: subtotalCents - fixedSavings,
    percentSubtotal: subtotalCents - percentSavings,
    breakEvenCents: fixedCents * RATE_SCALE / percentBasisPoints
  };
}

if (typeof document !== "undefined") {
  const form = document.getElementById("savings-form");
  const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
  const percent = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
  const currency = cents => money.format(cents / 100);

  function setText(id, value) {
    document.getElementById(id).textContent = value;
  }

  function updateResults() {
    const subtotalCents = Math.round(document.getElementById("subtotal").valueAsNumber * 100);
    const fixedCents = Math.round(document.getElementById("fixed-discount").valueAsNumber * 100);
    const percentBasisPoints = Math.round(document.getElementById("percent-discount").valueAsNumber * 100);
    const result = compareDiscounts(subtotalCents, fixedCents, percentBasisPoints);
    const fixedLabel = currency(fixedCents) + " off";
    const percentLabel = percent.format(percentBasisPoints / 100) + "% off";
    const difference = result.percentSavings - result.fixedSavings;
    let heading = "Both offers save " + currency(result.fixedSavings);

    if (difference !== 0) {
      const winner = difference > 0 ? percentLabel : fixedLabel;
      heading = winner + " saves " + currency(Math.abs(difference)) + " more";
    }

    setText("results-heading", heading);
    setText("result-intro", "On a " + currency(subtotalCents) + " eligible subtotal.");
    setText("fixed-savings", currency(result.fixedSavings));
    setText("percent-savings", currency(result.percentSavings));
    setText("fixed-subtotal", currency(result.fixedSubtotal) + " after discount");
    setText("percent-subtotal", currency(result.percentSubtotal) + " after discount");

    if (percentBasisPoints === RATE_SCALE) {
      setText("break-even", "Tie through " + currency(fixedCents));
      setText("threshold-note", "At 100%, both offers reduce this range of subtotals to $0.00. Above it, the percentage coupon saves more.");
    } else {
      const exactAtCent = Number.isInteger(result.breakEvenCents);
      const threshold = currency(result.breakEvenCents);
      setText("break-even", (exactAtCent ? "" : "About ") + threshold);
      setText("threshold-note", "On a nonzero cart, below the exact threshold favors the fixed coupon before rounding. Above it, the percentage coupon saves more.");
    }
  }

  form.addEventListener("submit", event => {
    event.preventDefault();
    if (form.reportValidity()) updateResults();
  });
  if (form.checkValidity()) updateResults();
}
