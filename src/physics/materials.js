// Matières au contact de la bille d'acier.
//   e : rebond à faible vitesse ; fall : ce qu'il perd avec la vitesse, e(v) = e / (1 + fall·v)
//   mu : frottement ; et : part de la vitesse tangente rendue par le caoutchouc, qui se tord puis se détend
export const MATERIALS = {
  playfield: { e: 0.32, fall: 0.1, mu: 0.22, et: 0 },
  flipper: { e: 0.74, fall: 0.16, mu: 0.85, et: 0.18 },
  rubber: { e: 0.8, fall: 0.13, mu: 0.8, et: 0.2 },
  metal: { e: 0.42, fall: 0.06, mu: 0.14, et: 0 },
  wood: { e: 0.38, fall: 0.08, mu: 0.25, et: 0 },
  plastic: { e: 0.36, fall: 0.08, mu: 0.18, et: 0 },
  bowl: { e: 0.25, fall: 0.05, mu: 0.1, et: 0 }, // plastique poli de l'entonnoir
  wire: { e: 0.3, fall: 0.05, mu: 0.14, et: 0 },
  felt: { e: 0.06, fall: 0, mu: 0.6, et: 0 }, // fond garni de feutre : il arrête la bille au-dessus du trou
  target: { e: 0.42, fall: 0.1, mu: 0.3, et: 0 },
  tentacle: { e: 0.55, fall: 0.12, mu: 0.5, et: 0.1 },
};
export const STEEL = { e: 0.9, mu: 0.06 }; // bille contre bille
