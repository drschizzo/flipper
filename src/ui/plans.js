// Le plan physique et les noms des tirs d'une table, chargés à la demande : le salon et les règles n'ont pas besoin du moteur d'images.
const PLANS = import.meta.glob('../tables/*/plan.js'), RULES = import.meta.glob('../tables/*/rules.js');
export const planOf = (id) => PLANS[`../tables/${id}/plan.js`]().then((m) => m.build());
/** Ce que le salon montre d'une table : sa visite (`TOUR`) si elle en a une, sinon tous ses tirs nommés. */
export const tourOf = (id) => RULES[`../tables/${id}/rules.js`]().then((m) => m.TOUR ?? m.RULES.labels);
