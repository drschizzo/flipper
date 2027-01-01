"""La bande-son du film : Offenbach (domaine public), orchestré ici, joué par les instruments échantillonnés de GarageBand et Logic, et les bruits du jeu.
python son.py <dossier>   (il faut GarageBand et ses sons d'orchestre, et swiftc)"""
import json, os, subprocess, sys, numpy as np
from scipy.signal import fftconvolve, butter, sosfilt, lfilter
D = sys.argv[1]; J = json.load(open(D + '/bruits.json')); R = J['RATE']; END = J['END']; N = int(round(END * R)); L = N + 4 * R
bank = np.fromfile(D + '/banque.f32', np.float32).astype(float); rng = np.random.default_rng(7)
bus = {k: np.zeros((2, L)) for k in ('sec', 'salle', 'sfx')}
def put(x, t, g=1, pan=0, wet=0.35, to=None):
    i = int(round(t * R)); 
    if i < 0: x = x[-i:]; i = 0
    n = min(len(x), L - i)
    if n <= 0: return
    a = (np.clip(pan, -1, 1) + 1) * np.pi / 4; v = np.stack([np.cos(a) * x[:n], np.sin(a) * x[:n]]) * g * 1.2
    if to: bus[to][:, i:i + n] += v; return
    bus['sec'][:, i:i + n] += v * (1 - wet * .5); bus['salle'][:, i:i + n] += v * wet
def filt(x, kind, f, order=2): return sosfilt(butter(order, np.array(f) / (R / 2), kind, output='sos'), x)
hz = lambda n: 123.4708 * 2 ** (n / 12)  # si 2
cache = {}
def memo(f):
    def g(*a):
        k = (f.__name__,) + tuple(round(v, 3) if isinstance(v, float) else v for v in a)
        if k not in cache: cache[k] = f(*a)
        return cache[k]
    return g
@memo
def lame(n, long):
    f = hz(n); t = np.arange(int(long * 5 * R)) / R; y = np.sin(2 * np.pi * f * t) * np.exp(-t / long) + .45 * np.sin(2 * np.pi * f * 2.0 * t) * np.exp(-t / long * 2) + .3 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t / long * 4) + .2 * np.sin(2 * np.pi * f * 6.7 * t) * np.exp(-t / long * 9)
    return y * np.minimum(1, t / .0006) / 1.6
@memo
def timbale(n): 
    t = np.arange(int(1.6 * R)) / R; f = hz(n); y = sum(a * np.sin(2 * np.pi * f * r * t * (1 + .02 * np.exp(-t / .03))) * np.exp(-t / d) for r, a, d in ((1, 1, .5), (1.5, .6, .35), (1.98, .4, .25), (2.44, .25, .2)))
    return (y + 1.2 * filt(rng.normal(0, 1, len(t)), 'low', 900) * np.exp(-t / .012)) / 2.2
@memo
def grosse(long=.55):
    t = np.arange(int(long * 4.4 * R)) / R; ph = np.cumsum(38 + 70 * np.exp(-t / .045)) / R; return np.tanh(2 * (np.sin(2 * np.pi * ph) * np.exp(-t / long) + .5 * filt(rng.normal(0, 1, len(t)), 'low', 1800) * np.exp(-t / .02)))
# ── Les musiciens : chaque note est demandée ici, puis jouée d'un coup par le lecteur d'échantillons
LOGIC = '/Library/Application Support/Logic/'; ORCH = LOGIC + 'Sampler Instruments/09 Orchestral/'
WHO = dict(tp='02 Brass/Trumpets', tb='02 Brass/Trombones', cor='02 Brass/French Horns', tu='02 Brass/Tuba Solo', cl='01 Woodwinds/Clarinet Solo', fl='01 Woodwinds/Flute Solo', vl='09 Strings/String Ensemble', cb='')
SPAN = dict(tp=(54, 86), tb=(40, 70), cor=(43, 76), tu=(31, 55), cl=(52, 92), fl=(62, 98), vl=(36, 96), cb=(40, 64))  # la contrebasse sonne une octave plus bas
notes = []
def joue(who, n, t, d, g, pan=0, wet=.3, tight=False):
    """`n` : demi-tons au-dessus de si 2 ; ramené dans l'étendue de l'instrument."""
    lo, hi = SPAN[who]; m = 47 + int(n)
    while m > hi: m -= 12
    while m < lo: m += 12
    notes.append((who, m, t + (0 if tight else rng.normal(0, .0035)), round(max(.08, d) / .04) * .04, g * rng.uniform(.93, 1.07), pan, wet))
def fichier(who, d):
    if who == 'cb': return LOGIC + 'Sampler Instruments/02 Bass/01 Acoustic Bass/Upright Jazz Bass.exs'
    return ORCH + WHO[who] + ('' if who == 'vl' else ' Staccato' if d < .3 else '+') + '.exs'
def orchestre():
    keys = sorted({(w, m, d) for w, m, _, d, *_ in notes}); H = os.path.dirname(os.path.abspath(__file__)); exe = D + '/joue'
    if not os.path.exists(exe): subprocess.run(['swiftc', '-O', H + '/joue.swift', '-o', exe], check=True)
    json.dump([dict(path=fichier(w, d), note=m, vel=100, dur=d, tail=.7) for w, m, d in keys], open(D + '/notes.json', 'w'))
    log = subprocess.run([exe, D + '/notes.json', D + '/notes.f32'], check=True, capture_output=True, text=True).stdout
    if 'PANNE' in log: raise SystemExit(log[:600])
    raw = np.fromfile(D + '/notes.f32', np.float32).astype(float); bank = {}
    for l in log.splitlines():
        if not l.startswith('N '): continue
        _, i, o, n, _ = l.split(); o, n = int(o), int(n); y = raw[o:o + 2 * n].reshape(-1, 2).T.copy(); e = np.abs(y).max(0)
        if e.max() < 1e-4: raise SystemExit('note muette %s' % (keys[int(i)],))
        # Même force pour toutes, et l'attaque pile sur le temps : un tuba parle 60 ms après la trompette.
        w = int(.12 * R); r = np.sqrt((y[:, :w * 3] ** 2).mean()); at = int(np.argmax(e > .35 * e.max())); y[:, -2400:] *= np.linspace(1, 0, 2400)
        bank[keys[int(i)]] = (y / r * .11, at)
    print(len(notes), 'notes,', len(keys), 'différentes')
    for w, m, t, d, g, pan, wet in notes:
        y, at = bank[(w, m, d)]; i = int(round(t * R)) - at; k = max(0, -i); i = max(0, i); y = y[:, k:k + L - i]; a = (pan + 1) * np.pi / 4; v = y * np.array([[np.cos(a)], [np.sin(a)]]) * g * 1.4
        bus['sec'][:, i:i + y.shape[1]] += v * (1 - wet * .4); bus['salle'][:, i:i + y.shape[1]] += v * wet
def fichier_son(p):
    r = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', LOGIC + p, '-f', 'f32le', '-ac', '1', '-ar', str(R), '-'], check=True, capture_output=True).stdout
    y = np.frombuffer(r, np.float32).astype(float); y = y[int(np.argmax(np.abs(y) > .1 * np.abs(y).max())):]; return y / np.abs(y).max()
KIT = 'Ultrabeat Samples/Indie Disco/SS_Kit04_'
claire = [fichier_son(KIT + 'Snare_%d.aif' % k) for k in (1, 2)]; crash = fichier_son(KIT + 'Crash.aif'); pied = fichier_son(KIT + 'Kick_1.aif')
# ── L'orchestre, phrase après phrase : une clarinette de café, puis le bastringue, puis tout l'Opéra-Bouffe
GROW = 7.4 / (len(J['keys']) - 1)  # l'orchestre se remplit doucement, et s'arrête bien avant le tutti : un air de café, pas une charge
beat = J['beats']; dessous = lambda n, ch: max([c + o for c in ch for o in (-24, -12, 0, 12) if n - 9 <= c + o <= n - 3], default=n - 12)
for m in J['melody']:
    p, t, n, d = m['phrase'] * GROW, m['t'], m['n'], m['end'] - m['t']; a = 1.12 if m['b'] % 2 == 0 else .95; s = min(d * .7, .26) if m['d'] <= 1 else d * .8; ch = J['chords'][int(m['b'] * 2)]; u = p / 12
    joue('cl', n + 24, t, s, (.62 if p < 4 else .4) * a, -.25, .3, True)
    if p >= 1: joue('fl', n + 36, t, s, (.34 + .1 * u) * a, .25, .35, True)
    if 2 <= p < 5: joue('cor', n + 12, t, s, .4 * a, .3, .4, True)
    if p >= 4: joue('tp', n + 12, t, s, (.5 + .3 * u) * a, .12, .35, True); joue('vl', n + 24, t, d * .85, .28 * a, -.45, .4)
    if p >= 6: joue('tp', dessous(n, ch) + 12, t, s, (.3 + .2 * u) * a, .35, .35)
    if p >= 8: joue('tb', n, t, s, .5 * a, -.2, .35, True); joue('vl', n + 36, t, d * .85, .26 * a, -.4, .4); joue('cor', n + 12, t, s, .4 * a, -.45, .45)
    if p >= 10: joue('tp', n + 24 if n <= 15 else n + 12, t, s, .42 * a, 0, .4, True); joue('fl', n + 24, t, s, .3, .4, .4)
for h in range(int(J['melody'][-1]['b'] * 2) + 1):
    b = h / 2; t = beat[h]; p = int(b // 8) * GROW; ch = J['chords'][h]; e = beat[h + 1] - t; u = p / 12
    if h % 2 == 0:
        v = ch[0] - (0 if b % 2 == 0 else 5)
        joue('cb', v - 12, t, max(.16, e * .9), .8 - .25 * u, 0, .12)
        if p >= 3: joue('tu', v - 12, t, e * .8, .42 + .22 * u, -.08, .25)
        if p >= 5: put(pied, t, .16 + .16 * u, 0, .2)
        if p >= 7 and b % 2 == 0: put(timbale(v if v > -14 else v + 12), t, .16 + .16 * u, 0, .5)
    else:
        for k, q in enumerate(ch):
            q = 8 + (q - 8) % 12  # accords serrés, au milieu
            joue('cor', q, t, e * .55, .24 + .08 * u, .4 - .1 * k, .4)
            if p >= 5: joue('tb', q, t, e * .5, .26 + .14 * u, -.45 + .1 * k, .35)
            if p >= 2: joue('cl', q + 12, t, e * .5, .16, -.4, .3)
        if p >= 2: put(claire[h // 2 % 2], t, .07 + .2 * u, .08, .3)
    if p >= 8: put(claire[h % 2], t + e / 2, .05 + .1 * u, .08, .3)
    if p >= 10: put(claire[(h + 1) % 2], t + e / 4, .05 + .06 * u, .08, .3); put(claire[h % 2], t + e * .75, .05 + .08 * u, .08, .3)
    if b % 8 == 0 and p >= 4: put(crash, t, .1 + .2 * u, -.3, .35)
# Roulement, et l'accord
c = J['coda']; K = J['keys'][-1]
t = c - 1.2
while t < c - .02: put(claire[int(t * 997) % 2], t, .06 + .3 * ((t - c + 1.2) / 1.2) ** 2, .05, .35); t += .045
for w, ns, g in (('tp', (12, 16, 19, 24), .6), ('tb', (0, 7, 4), .6), ('cor', (0, 4, 7, 12), .45), ('tu', (-12,), .75), ('cl', (24, 28, 31), .35), ('fl', (36, 40), .35), ('vl', (0, 12, 19, 28, 36), .35), ('cb', (-24,), .9)):
    for k, n in enumerate(ns): joue(w, K + n, c, .36, g, (k - len(ns) / 2) * .22, .7, True)
put(pied, c, .7, 0, .4); put(timbale(K - 12), c, .6, 0, .6); put(crash, c, .55, .2, .5)
# Le vide, puis la clarinette seule, presque pour elle-même : elle ramène au début
T = END - c
for k, n in enumerate((3, 5, 8, 7, 5, 10, 10)): joue('cl', n + 24, c + 1.05 + k * .3, .24 if k < 6 else .5, (.4, .4, .42, .4, .42, .46, .5)[k], .1, .8, True); put(lame(n + 36, .4), c + 1.05 + k * .3, .09, -.2, .9)
joue('cl', 22, END - .54, .2, .5, .1, .6, True); joue('cl', 26, END - .27, .2, .55, .1, .6, True)
orchestre()
# ── Les notes que la bille frappe : le carillon d'un vieux flipper
for s in J['struck']: put(lame(s['n'] + 24, .22), s['t'], (.2 if s['t'] < 8 else .16) * (1 if s['on'] else .5), 0, .35)
# ── Les bruits du jeu
last = {}
for t0, name, g, rate, pan in sorted(J['sounds']):
    if t0 - last.get(name, -1) < .012 or g < .012: continue
    last[name] = t0; o, n = J['names'][name][rng.integers(4)]; x = bank[o:o + n]
    if abs(rate - 1) > .005: x = np.interp(np.arange(0, n - 1, rate), np.arange(n), x)
    put(x, t0, min(1.6, g) * .6, pan * .7, 0, 'sfx')
# ── Le vent de la chute
for d in J['dives']:
    a, b = d['from'], d['to']; T = b - a; t = np.arange(int((T + .35) * R)) / R; u = np.clip(t / T, 0, 1); x = rng.normal(0, 1, len(t))
    if d.get('long'):  # un souffle continu, qui s'ouvre à chaque fenêtre
        sh = .5 * np.minimum(1, t / 1.5) * np.clip((T + .1 - t) / 3.2, 0, 1) ** 1.2
        for w in d['windows']: sh = sh * (1 + .7 * np.exp(-((t - (w - a) - .12) / .13) ** 2))
        y = filt(x, 'band', [300, 1500]) * 1.2
    else: sh = np.sin(np.pi * np.clip(t / (T + .1), 0, 1)) ** 1.5; y = filt(x, 'band', [250, 900]) * (1 - u) + filt(x, 'band', [900, 3000]) * u
    sh = np.convolve(sh, np.ones(900) / 900, 'same')
    put(y * sh, a, .3, 0, .4); put(grosse(.22), b, .35, 0, .3)
# ── Salle et mélange
ir_t = np.arange(int(2.2 * R)) / R; ir = np.stack([sum(filt(rng.normal(0, 1, len(ir_t)), 'band', f) * np.exp(-ir_t / d) for f, d in (([120, 500], .3), ([500, 2000], .26), ([2000, 7000], .15))) * np.minimum(1, ir_t / .02) for _ in range(2)]); ir[:, :int(.014 * R)] = 0; ir /= np.sqrt((ir ** 2).sum(1, keepdims=True))
box = np.stack([bank[o:o + n] for o, n in J['names']['caisse']])
wet = np.stack([fftconvolve(bus['salle'][k], ir[k])[:L] for k in range(2)]); knock = np.stack([bus['sfx'][k] + .12 * fftconvolve(bus['sfx'][k], box[k])[:L] for k in range(2)])
knock = np.stack([np.tanh(1.5 * filt(k, 'high', 70)) / 1.5 for k in knock])  # francs, sans écraser l'orchestre
music = bus['sec'] + .8 * wet
music = np.stack([k + .7 * filt(k, 'high', 2600, 1) - .35 * filt(k, 'low', 90, 1) for k in music])  # plus d'air, moins de ventre
# Le jeu devant, l'orchestre juste derrière.
t = np.arange(L) / R; rise = np.interp(t, [0, .5 * c, c, c + 1.2, END], [.8, .85, 1., .95, .8])
mix = music * rise * .5 + knock * .55
tail = mix[:, N:].copy(); mix = mix[:, :N]; fade = np.ones(tail.shape[1]); mix[:, :tail.shape[1]] += tail[:, :N] * .8  # la queue du dernier son passe sur le début : la boucle ne s'entend pas

for a in range(0, int(END) - 2, 3): print(a, 'orchestre %.3f  chocs %.3f' % tuple(np.sqrt((b[:, a * R:(a + 3) * R] ** 2).mean()) for b in (music * rise * .5, knock * .55)))
mix = np.stack([filt(k, 'high', 28) for k in mix]); np.save(D + '/brut.npy', mix)
# Limiteur doux
x = mix / np.percentile(np.abs(mix), 99.9) * .85; peak = np.abs(x).max(0); w = int(.004 * R)
from scipy.ndimage import maximum_filter1d, uniform_filter1d
g = np.minimum(1, .9 / np.maximum(1e-6, maximum_filter1d(peak, 2 * w))); g = uniform_filter1d(g, w); x = np.clip(x * g, -.97, .97)
from scipy.io import wavfile
wavfile.write(D + '/son.wav', R, (x.T * 32767).astype(np.int16)); print('son', x.shape[1] / R, 's')
