const { test } = require("node:test");
const assert = require("node:assert");
const { motsDetectes, similarite, distanceMetres } = require("../src/utils/texte");

test("les mots interdits sont repérés sans tenir compte des accents", () => {
  assert.deepStrictEqual(motsDetectes("Quel IMBÉCILE !"), ["imbecile"]);
  assert.deepStrictEqual(motsDetectes("La conduite est cassée"), []);
});

test("similarité et distance des doublons", () => {
  assert.strictEqual(similarite("lampadaire en panne", "lampadaire en panne"), 1);
  assert.strictEqual(similarite("fuite d'eau", "poubelle pleine"), 0);
  assert.ok(distanceMetres(36.75, 5.06, 36.7501, 5.06) < 20);
});
