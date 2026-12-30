// Programmes graphiques : préparés en parallèle par le navigateur, sans jamais figer la page. Three.js saute un objet
// dont le programme n'est pas prêt ; on répète donc la scène une fois pour tout demander, puis pour de bon.
let exact = 0;
/** Dessin unique (texture cuite) : il ne doit rien sauter, on attend ses programmes sur place. */
export function atOnce(draw) {
  exact++;
  try { return draw(); } finally { exact--; }
}
/** À poser une fois le moteur prêt. `settle` attend tout ce qui a été demandé ; `asked` en donne le nombre. */
export function warm(renderer) {
  const { backend } = renderer, make = backend.createRenderPipeline.bind(backend), pending = new Set(), state = { asked: 0, ready: 0 };
  backend.createRenderPipeline = (object, promises = null) => {
    if (promises || exact) return make(object, promises);
    const list = [];
    make(object, list);
    for (const p of list) {
      state.asked++;
      pending.add(p);
      p.then(() => { pending.delete(p); state.ready++; });
    }
  };
  state.settle = async (step = () => {}) => {
    while (pending.size) {
      await Promise.race([Promise.all(pending), new Promise((r) => setTimeout(r, 120))]);
      step(state.ready / state.asked);
    }
  };
  return state;
}
