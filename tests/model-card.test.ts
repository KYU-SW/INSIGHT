import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import { loadVerifiedModelCard } from "../src/lib/model-card";

test("deployed head.pt and scaler.npz are exactly the artifacts described by model_card.json", async () => {
  const { card, weightsMatchCard, mismatched, cardSha256 } = await loadVerifiedModelCard();
  assert.deepEqual(mismatched, []);
  assert.equal(weightsMatchCard, true);
  assert.equal(card.model_name, "MLP_MAX_h07");
  const expectedCardSha = createHash("sha256").update(await readFile(join(process.cwd(), "model_card.json"))).digest("hex");
  assert.equal(cardSha256, expectedCardSha);
});

test("model card test counts are internally consistent with the subject split", async () => {
  const { card } = await loadVerifiedModelCard();
  const [[tn, fp], [fn, tp]] = card.test.confusion_matrix_rows_true_HC_ALS;
  assert.equal(tn + fp + fn + tp, card.data_split.recordings.test);
  assert.equal(Math.round(((tn + tp) / (tn + fp + fn + tp)) * 1e4) / 1e4, card.test.accuracy);
  // Every provenance proof step (scripts/build_model_card.py) must have passed when the card was written.
  const proofs = Object.entries(card.provenance_checks).filter(([, value]) => typeof value === "boolean");
  assert.ok(proofs.length >= 10);
  assert.deepEqual(proofs.filter(([, ok]) => !ok), []);
  assert.equal(card.training_run.run_id, "20261005T055211_070474Z");
  // Subject-level uncertainty: 41 test subjects, every CI brackets its point estimate.
  assert.equal(card.test_uncertainty.subjects.HC + card.test_uncertainty.subjects.ALS, card.data_split.subjects.test);
  for (const level of ["recording", "subject"] as const)
    for (const { value, ci95 } of Object.values(card.test_uncertainty[level])) assert.ok(ci95[0] <= value && value <= ci95[1]);
  assert.equal(card.test_uncertainty.recording.accuracy.value, card.test.accuracy);
});
