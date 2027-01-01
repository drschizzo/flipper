// Plein écran au doigt : la barre d'adresse et les boutons du téléphone s'effacent au premier toucher.
// Un navigateur ne l'accorde qu'en réponse à un geste, et le reprend à chaque page : il se redemande donc une fois par page.
// Une fois seulement : qui en sort par un geste « retour » n'y est pas ramené de force.
const KEY = 'salon.fenetre', root = document.documentElement;
const installed = ['fullscreen', 'standalone'].some((m) => matchMedia(`(display-mode: ${m})`).matches) && !document.fullscreenElement;
/** Vrai si l'écran est tactile et que le navigateur sait l'occuper en entier (pas Safari sur iPhone, ni le jeu une fois installé). */
export const offered = matchMedia('(pointer: coarse)').matches && !!document.fullscreenEnabled && !installed;
export const wanted = () => { try { return localStorage.getItem(KEY) !== '1'; } catch { return true; } };
const enter = () => root.requestFullscreen({ navigationUI: 'hide' }).catch(() => { /* refusé : on joue dans la fenêtre */ });

/** Retient le choix et l'applique aussitôt. Faux si le navigateur ne retient rien. */
export function choose(on) {
  if (on && !document.fullscreenElement) enter();
  else if (!on && document.fullscreenElement) document.exitFullscreen().catch(() => {});
  try { on ? localStorage.removeItem(KEY) : localStorage.setItem(KEY, '1'); return true; } catch { return false; }
}

/** Au premier doigt relevé. Un lien quitte la page, et un bouton de réglage décide lui-même : ceux-là n'y comptent pas. */
export function watch() {
  if (!offered) return;
  const up = (e) => {
    if (e.pointerType === 'mouse' || e.target.closest?.('a, .leger')) return;
    if (wanted() && !document.fullscreenElement) enter();
  };
  // Refusé, il se redemande au toucher suivant ; obtenu une fois, c'est fini pour cette page.
  document.addEventListener('fullscreenchange', () => removeEventListener('pointerup', up, true), { once: true });
  addEventListener('pointerup', up, true);
}
