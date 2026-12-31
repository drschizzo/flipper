// Le plan physique et les noms des tirs d'une table, chargés à la demande : le salon et les règles n'ont pas besoin du moteur d'images.
const PLANS = import.meta.glob('../tables/*/plan.js'), RULES = import.meta.glob('../tables/*/rules.js');
export const planOf = (id) => PLANS[`../tables/${id}/plan.js`]().then((m) => m.build());
export const labelsOf = (id) => RULES[`../tables/${id}/rules.js`]().then((m) => m.RULES.labels);
