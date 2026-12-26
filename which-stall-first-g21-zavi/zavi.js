// Zavi. This file is the same in every game.
// frame(mood, t) works out every line of his body at one moment, t seconds into a mood. The player at the end draws it.
// Head: DiceBear "Adventurer" by Lisa Wischofsky, CC BY 4.0. Body, faces and movement are new.
const REST = { x: 0, y: 0, sq: 1, lean: 0, hip: 0, head: 0, hx: 0, hy: 0, lx: 0, ly: 0, lid: 0, cheek: 0, joy: 0, br: 0, bt: 0, mw: 62, mo: 0, ms: 14, mt: 0,
  Lx: 99, Ly: 229, Lb: .55, La: 0, Lh: 0, Rx: 181, Ry: 229, Rb: .55, Ra: 0, Rh: 0, Lf: 0, Rf: 0, fl: 0, fr: 0 };
// Hand shapes: four fingers as [angle, length], the thumb last
const HANDS = [[[-14, 9], [0, 10], [14, 9], [58, 9]], [[-26, 17], [-2, 19], [22, 17], [66, 14]], [[-4, 21], [6, 8], [18, 8], [50, 9]], [[-12, 9], [2, 9], [16, 9], [86, 20]]];
const P = {
  // telling the story
  openL: { lean: -3, head: -5, lx: -1, ly: .1, br: 8, ms: 20, Lx: 73, Ly: 155, Lb: -.75, La: -12, Lh: 1, Rx: 172, Ry: 218, Rb: 1, Ra: 70, Rh: 0 },
  count: { lean: 2, head: 4, lx: -.2, ly: 0, br: 16, ms: 22, Lx: 74, Ly: 134, Lb: -1, La: 8, Lh: 2, Rx: 172, Ry: 218, Rb: 1, Ra: 70 },
  both: { lean: 0, head: -2, lx: -.8, ly: .1, br: 10, ms: 20, Lx: 76, Ly: 174, Lb: -.6, La: -6, Lh: 1, Rx: 198, Ry: 174, Rb: -.6, Ra: -6, Rh: 1 },
  wait: { lean: 0, head: 5, lx: 0, ly: .15, br: 4, ms: 24, mw: 58, Lx: 95, Ly: 229, Lb: .5, La: 0, Rx: 172, Ry: 218, Rb: 1, Ra: 70 },
  waitLook: { lean: -2, head: -4, lx: -.6, ly: .9, lid: .12, br: 2, ms: 20, mw: 54, Lx: 97, Ly: 230, Lb: .5, La: 0, Rx: 172, Ry: 218, Rb: 1, Ra: 70 },
  // a wave
  hi: { lean: 1, head: -5, br: 14, ms: 28, mw: 72, mo: 26, Lx: 66, Ly: 134, Lb: -1, La: -14, Lh: 1, Rx: 172, Ry: 218, Rb: 1, Ra: 70 },
  hi2: { lean: -1, head: 4, br: 14, ms: 28, mw: 72, mo: 26, Lx: 79, Ly: 126, Lb: -1, La: 22, Lh: 1, Rx: 172, Ry: 218, Rb: 1, Ra: 70 },
  // hint
  aha: { y: -5, lean: 3, head: 7, lx: 0, ly: -.5, br: 26, ms: 26, mo: 34, mw: 56, Lx: 79, Ly: 126, Lb: -1, La: 10, Lh: 2, Rx: 172, Ry: 218, Rb: 1, Ra: 70 },
  down: { lean: -10, hip: 4, head: -9, hy: 2, lx: -.8, ly: 1, lid: .08, br: 6, ms: 20, mw: 60, mo: 14, Lx: 87, Ly: 230, Lb: -.35, La: -14, Lh: 2, Rx: 178, Ry: 214, Rb: 1, Ra: 70 },
  jab: { lean: -13, hip: 5, head: -11, hy: 3, lx: -.8, ly: 1, lid: .08, br: 10, ms: 22, mw: 62, mo: 24, Lx: 84, Ly: 238, Lb: -.15, La: -10, Lh: 2, Rx: 178, Ry: 214, Rb: 1, Ra: 70 },
  // right answer
  crouch: { sq: .87, head: -2, hy: 5, ly: .2, cheek: .3, br: -2, ms: 26, mw: 62, Lx: 92, Ly: 224, Lb: .9, Rx: 188, Ry: 224, Rb: .9 },
  fly: { y: -34, sq: 1.05, head: 5, hy: -4, ly: -.6, joy: 1, br: 24, ms: 30, mw: 88, mo: 46, Lx: 78, Ly: 116, Lb: -.7, La: 8, Lh: 1, Rx: 196, Ry: 116, Rb: -.7, Ra: 8, Rh: 1, Lf: 1, Rf: 1 },
  cheer: { sq: 1, head: -6, joy: 1, br: 14, ms: 30, mw: 86, mo: 38, Lx: 72, Ly: 128, Lb: -1, La: 6, Lh: 1, Rx: 200, Ry: 128, Rb: -1, Ra: 6, Rh: 1 },
  cheer2: { sq: .98, lean: 3, head: 7, joy: 1, br: 14, ms: 30, mw: 84, mo: 34, Lx: 80, Ly: 118, Lb: -1, La: 14, Lh: 1, Rx: 202, Ry: 136, Rb: -1, Ra: 0, Rh: 1 },
  // not quite
  shrug: { sq: .985, head: 11, hy: 3, lx: -.1, ly: -.1, br: 12, bt: 15, ms: -5, mw: 40, mo: 8, mt: 7, Lx: 79, Ly: 168, Lb: -1, La: -28, Lh: 1, Rx: 196, Ry: 168, Rb: -1, Ra: -28, Rh: 1 },
  think: { lean: -3, head: -8, lx: -.6, ly: .9, lid: .2, br: 4, bt: 8, ms: 3, mw: 36, mt: -5, Lx: 110, Ly: 175, Lb: -1, La: 20, Lh: 0, Rx: 172, Ry: 218, Rb: 1, Ra: 70 },
  goOn: { lean: 2, head: 6, lx: 0, ly: 0, br: 14, cheek: .22, ms: 26, mw: 68, mo: 22, Lx: 72, Ly: 172, Lb: -.9, La: -38, Lh: 3, Rx: 172, Ry: 218, Rb: 1, Ra: 70 },
};
// Each mood: [seconds, pose, is he talking]
const MOODS = {
  tell: { still: .9, end: 8, keys: [[0, 'wait'], [.45, 'openL', 1], [1.3, 'openL', 1], [1.6, 'both', 1], [2.3, 'both', 1], [2.65, 'count', 1], [3.5, 'count', 1], [4, 'waitLook'], [5.4, 'waitLook'], [5.8, 'wait'], [8, 'wait']] },
  hint: { still: 2.4, end: 5, keys: [[0, 'wait'], [.3, 'aha'], [1.3, 'aha', 1], [1.75, 'down', 1], [2.15, 'jab', 1], [2.45, 'down', 1], [2.8, 'jab', 1], [3.1, 'down'], [4.3, 'down'], [4.8, 'wait'], [5, 'wait']] },
  right: { still: .62, end: 3.8, keys: [[0, 'wait'], [.3, 'crouch'], [.6, 'fly'], [.92, 'crouch'], [1.15, 'cheer'], [1.5, 'cheer2'], [1.85, 'cheer'], [2.2, 'cheer2'], [2.55, 'cheer'], [3.1, 'cheer'], [3.5, 'wait'], [3.8, 'wait']] },
  wrong: { still: .8, end: 6.4, keys: [[0, 'wait'], [.4, 'shrug'], [1.6, 'shrug'], [2.1, 'think'], [3.7, 'think'], [4.1, 'goOn', 1], [5.5, 'goOn'], [6, 'wait'], [6.4, 'wait']] },
  // small things between questions: a breath, a blink, now and then a look at the prices
  idle: { still: 0, end: 10, keys: [[0, 'wait'], [6.5, 'wait'], [6.9, 'waitLook'], [8.4, 'waitLook'], [8.8, 'wait'], [10, 'wait']] },
  // hello to a new day
  hello: { still: 1, end: 4.2, keys: [[0, 'wait'], [.35, 'hi'], [.6, 'hi2'], [.85, 'hi'], [1.1, 'hi2'], [1.35, 'hi'], [1.8, 'both', 1], [3, 'both', 1], [3.5, 'wait'], [4.2, 'wait']] },
  // right, but try again
  good: { still: 1, end: 3.2, keys: [[0, 'wait'], [.4, 'goOn', 1], [2.4, 'goOn'], [2.9, 'wait'], [3.2, 'wait']] },
  wait: { still: 0, end: 6, keys: [[0, 'wait'], [2.4, 'wait'], [2.8, 'waitLook'], [4.6, 'waitLook'], [5, 'wait'], [6, 'wait']] },
};
const mix = (a, b, k) => a + (b - a) * k, rad = d => d * Math.PI / 180, r1 = n => Math.round(n * 10) / 10;
const ease = k => { const s = 1.25, u = k - 1; return k <= 0 ? 0 : k >= 1 ? 1 : k < .35 ? mix(k * k * 2.2, 1 + (s + 1) * u * u * u + s * u * u, k / .35) : 1 + (s + 1) * u * u * u + s * u * u; };
// When a new movement starts, he glides into it from the pose he was in.
let glideFrom = null;
function poseAt(mood, t) {
  const p = keyPose(mood, t);
  if (glideFrom && t < .28) { const k = Math.max(0, t / .28), s = k * k * (3 - 2 * k); for (const n in REST) p[n] = mix(glideFrom[n], p[n], s); }
  return p;
}
function keyPose(mood, t) {
  const { keys, end } = MOODS[mood]; t = ((t % end) + end) % end;
  let i = keys.length - 1; while (i > 0 && keys[i][0] > t) i--;
  const a = { ...REST, ...P[keys[i][1]] }, next = keys[i + 1]; if (!next) return { ...a, talk: 0 };
  const b = { ...REST, ...P[next[1]] }, k = keys[i][1] === next[1] ? 0 : ease((t - keys[i][0]) / (next[0] - keys[i][0])), o = {};
  for (const n in REST) o[n] = mix(a[n], b[n], k);
  o.handL = [a.Lh, b.Lh, Math.min(1, Math.max(0, k))]; o.handR = [a.Rh, b.Rh, Math.min(1, Math.max(0, k))]; o.talk = keys[i][2] && next[2] ? 1 : keys[i][2] || next[2] ? .5 : 0;
  return o;
}
const spin = ([x, y], [cx, cy], d) => { const c = Math.cos(rad(d)), s = Math.sin(rad(d)); return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]; };
// Two bones from a to b. bend says which way, and how much, the joint sticks out.
function limb(a, b, one, two, bend) {
  let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; const max = (one + two) * .995;
  if (d > max) { b = [a[0] + dx / d * max, a[1] + dy / d * max]; dx = b[0] - a[0]; dy = b[1] - a[1]; d = max; }
  const h = Math.sqrt(Math.max(0, one * one - d * d / 4)) * bend, j = [(a[0] + b[0]) / 2 - dy / d * h, (a[1] + b[1]) / 2 + dx / d * h];
  const p = (u, v, k) => [mix(u[0], v[0], k), mix(u[1], v[1], k)], s = v => `${r1(v[0])} ${r1(v[1])}`, dir = Math.atan2(b[1] - j[1], b[0] - j[0]) * 180 / Math.PI;
  return { end: b, dir, d: `M${s(a)}L${s(p(a, j, .62))}Q${s(j)} ${s(p(j, b, .38))}L${s(b)}`, cuff: `M${s(p(j, b, .88))}L${s(b)}` };
}
function hand([from, to, k], side) {
  return HANDS[Math.round(from)].map(([a, l], i) => { const [b, m] = HANDS[Math.round(to)][i], g = rad(mix(a, b, k) * side), n = mix(l, m, k); return `M${r1(3 + Math.cos(g) * 2)} ${r1(Math.sin(g) * 4)}L${r1(3 + Math.cos(g) * n)} ${r1(Math.sin(g) * n)}`; }).join('');
}
function frame(mood, t) {
  const p = poseAt(mood, t), lateHead = poseAt(mood, t - .05), lateHands = poseAt(mood, t - .03), breath = Math.sin(t * 2.6), out = {};
  const blinkAt = (t + .4) % 2.9, blink = blinkAt < .16 ? Math.sin(blinkAt / .16 * Math.PI) : 0;
  const say = p.talk ? p.talk * (.5 + .5 * Math.sin(t * 17)) * (.62 + .38 * Math.sin(t * 5.3 + 1)) : 0, beat = p.talk ? Math.sin(t * 8.5) * p.talk : 0;
  // Everything stands on the ground at y 318. Squash keeps the feet still.
  const sy = p.sq + breath * .006, up = y => 318 - (318 - y) * sy + p.y, hipC = [140 + p.hip + p.x, up(226)], place = q => { const [x, y] = spin(q, [140, 226], p.lean); return [x + p.hip + p.x, up(y)]; };
  out.torso = `translate(${r1(p.hip + p.x)} ${r1(318 - 318 * sy + p.y)}) scale(1 ${sy.toFixed(3)}) rotate(${r1(p.lean)} 140 226)`;
  const neck = place([140, 164]);
  out.head = `translate(${r1(neck[0] + lateHead.hx)} ${r1(neck[1] + lateHead.hy - breath * .7)}) rotate(${r1(lateHead.head + lateHead.lean * .4 + beat * 1.6)}) scale(.252) translate(-363 -590)`;
  // Legs
  const foot = (x, lift) => [x + p.x, 303 + p.y - (lift ? 0 : 0)], tuck = p.y < -6 ? Math.min(1, -p.y / 34) : 0;
  const fl = foot(123 - tuck * 6, p.Lf), fr = foot(159 + tuck * 8, p.Rf); fl[1] -= tuck * 10; fr[1] -= tuck * 4;
  const legL = limb([hipC[0] - 13, hipC[1]], fl, 40, 40, .55), legR = limb([hipC[0] + 13, hipC[1]], fr, 40, 40, -.55);
  out.legL = legL.d; out.legR = legR.d; out.shoeL = `translate(${r1(fl[0])} ${r1(fl[1])}) rotate(${r1(-tuck * 16)})`; out.shoeR = `translate(${r1(fr[0])} ${r1(fr[1])}) rotate(${r1(tuck * 22)})`;
  // Arms
  const armL = limb(place([115, 176]), [lateHands.Lx + p.x, up(lateHands.Ly) + beat * 3], 33, 33, lateHands.Lb), armR = limb(place([165, 176]), [lateHands.Rx + p.x, up(lateHands.Ry) + (lateHands.Rh > .5 ? -beat * 3 : 0)], 33, 33, -lateHands.Rb);
  out.armL = armL.d; out.cuffL = armL.cuff; out.armR = armR.d; out.cuffR = armR.cuff;
  out.handL = `translate(${r1(armL.end[0])} ${r1(armL.end[1])}) rotate(${r1(armL.dir + lateHands.La)})`; out.handR = `translate(${r1(armR.end[0])} ${r1(armR.end[1])}) rotate(${r1(armR.dir - lateHands.Ra)})`;
  out.fingersL = hand(lateHands.handL, 1); out.fingersR = hand(lateHands.handR, -1);
  // Face, in the head's own numbers
  const lx = r1(p.lx * 20), ly = r1(p.ly * 20); out.pupilL = `translate(${lx} ${ly})`; out.pupilR = `translate(${r1(p.lx * 25)} ${r1(p.ly * 25)})`;
  const joy = Math.max(0, Math.min(1, p.joy)), lid = Math.min(1, p.lid + blink * (1 - joy)), low = Math.max(p.cheek, blink * .12) * (1 - joy);
  // The lids are skin. With joy they meet in a curve, so the eyes smile.
  const top = r => { const y = mix(-r - 8 + lid * (2 * r - 4), 20, joy), c = mix(y + (lid > .5 ? 12 : -6), -r * 1.15, joy); return `M${-r - 14} ${-r - 20}H${r + 14}V${r1(y)}Q0 ${r1(c)} ${-r - 14} ${r1(y)}Z`; };
  const bottom = r => { const y = mix(r + 8 - low * 1.1 * r, 20, joy), c = mix(y - low * 60, -r * 1.15, joy); return `M${-r - 14} ${r + 20}H${r + 14}V${r1(y)}Q0 ${r1(c)} ${-r - 14} ${r1(y)}Z`; };
  out.topL = top(56); out.lowL = bottom(56); out.topR = top(66); out.lowR = bottom(66);
  const b = p.br + beat * 3; out.browL = `translate(218 ${r1(336 - b)}) rotate(${r1(-12 - p.bt)})`; out.browR = `translate(386 ${r1(318 - b)}) rotate(${r1(2 + p.bt)})`;
  const w = p.mw - say * 10, o = Math.max(0, p.mo * (p.talk ? .45 : 1) + say * 40), m = p.ms, y0 = m * .55, yl = y0 + o * 1.25 + Math.max(0, m) * .75;
  out.mouthAt = `translate(318 508) rotate(${r1(-7 + p.mt)})`;
  out.mouth = `M${r1(-w)} ${r1(-m)}Q0 ${r1(y0)} ${r1(w)} ${r1(-m)}C${r1(w)} ${r1(yl * .7)} ${r1(w * .56)} ${r1(yl)} 0 ${r1(yl)}C${r1(-w * .56)} ${r1(yl)} ${r1(-w)} ${r1(yl * .7)} ${r1(-w)} ${r1(-m)}Z`;
  const tooth = Math.min(1, o / 26) * 15; out.teeth = `M${r1(-w)} ${r1(-m)}Q0 ${r1(y0)} ${r1(w)} ${r1(-m)}V${r1(-m + tooth)}Q0 ${r1(y0 + tooth)} ${r1(-w)} ${r1(-m + tooth)}Z`; out.tongue = `translate(8 ${r1(yl + 12)})`;
  out.shadow = `translate(${r1(141 + p.x)} 320) scale(${(1 + p.y / 90).toFixed(2)} 1)`;
  return out;
}

// ---------- Player ----------
// zavi.say(mood) plays a movement once, then he goes back to standing quietly. zavi.stand() puts him in the slot on the screen.
const drawing = `<svg viewBox="0 0 280 330">
<defs><clipPath id="zavi-l"><circle r="60"></circle></clipPath><clipPath id="zavi-r"><circle r="70"></circle></clipPath><clipPath id="zavi-m"><path data-z="mouth"></path></clipPath></defs>
<ellipse data-z="shadow" cx="0" cy="0" rx="46" ry="5" fill="#0b2d4f" opacity=".16"></ellipse>
<g fill="none" stroke-linecap="round" stroke-linejoin="round">
<path data-z="legR" stroke="#101010" stroke-width="25"></path><path data-z="legR" stroke="#2a5c9e" stroke-width="20.4"></path>
<path data-z="legL" stroke="#101010" stroke-width="25"></path><path data-z="legL" stroke="#2f68b3" stroke-width="20.4"></path>
</g>
<g data-z="shoeR" stroke="#101010" stroke-width="2.3" stroke-linejoin="round"><path d="M-12 -7C-6 -10 6 -10 11 -7C13 0 24 1 26 8C27 12 26 14 23 14H-10C-13 14 -14 12 -14 9Z" fill="#fff"></path><path d="M-13.5 8.500H26" fill="none"></path><path d="M9 -2L14 -5M13 1.500L18 -1.5" fill="none"></path></g>
<g data-z="shoeL" stroke="#101010" stroke-width="2.3" stroke-linejoin="round"><path d="M12 -7C6 -10 -6 -10 -11 -7C-13 0 -24 1 -26 8C-27 12 -26 14 -23 14H10C13 14 14 12 14 9Z" fill="#fff"></path><path d="M13.5 8.500H-26" fill="none"></path><path d="M-9 -2L-14 -5M-13 1.500L-18 -1.5" fill="none"></path></g>
<g data-z="torso" stroke="#101010" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round">
<path d="M118 163C106 164 103 172 103 182L101 226C101 235 105 238 112 238H168C175 238 179 235 179 226L177 182C177 172 174 164 162 163Z" fill="#f58a4b"></path>
<path d="M101.5 226C112 230 168 230 178.5 226V229C178 236 175 238 168 238H112C105 238 101 236 101.5 226Z" fill="#dd6d2d"></path>
<path d="M120 226L126 206H154L160 226" fill="none"></path>
<path d="M112 160C112 178 168 178 168 160Z" fill="#dd6d2d"></path>
<path d="M131 174V188M149 174V188" fill="none" stroke-width="2.6"></path>
</g>
<g fill="none" stroke-linecap="round" stroke-linejoin="round">
<g data-z="handR"><path data-z="fingersR" stroke="#101010" stroke-width="11"></path><circle cx="3" r="9.4" fill="#101010"></circle><circle cx="3" r="7.2" fill="#f2d3b1"></circle><path data-z="fingersR" stroke="#f2d3b1" stroke-width="6.6"></path></g>
<path data-z="armR" stroke="#101010" stroke-width="22"></path><path data-z="armR" stroke="#f58a4b" stroke-width="17.4"></path><path data-z="cuffR" stroke="#dd6d2d" stroke-width="17.4" stroke-linecap="butt"></path>
</g>
<g data-z="head">
<path d="M396 164.8a224.8 224.8 0 0 1 104.8 42.4c6.2 4.9 12.5 9.4 18 15a225.4 225.4 0 0 1 71.8 149 58.5 58.5 0 0 1 50.9 42.2 71 71 0 0 1-27.6 76.5c-11 7.7-24.5 12-38 11.7-5 0-10-1.6-15-1.8-1.9 2.2-3.3 4.9-4.8 7.3A223.3 223.3 0 0 1 389 609.8c-11 .7-21.9 2-33 .7a223.7 223.7 0 0 1-178.8-342.3A223.4 223.4 0 0 1 352 163.5c14.6-1.4 29.4-.3 44 1.3Z" fill="#101010"></path><path fill-rule="evenodd" clip-rule="evenodd" d="M498.8 213.2A216 216 0 0 0 363 169c-13-.2-26.2 1.6-39 4a218 218 0 0 0-113.6 365.5 218.5 218.5 0 0 0 260.4 40.2c35-18.8 64.2-47.3 84.4-81.5l-3-1.6c-2.8-1.4-5.7-3-8-5-2.2-2-.3-5.8 2.7-4.7 1.5.7 3 1.6 4.4 2.4a55 55 0 0 0 59.6-3.6 64.5 64.5 0 0 0 25-69.8 53.1 53.1 0 0 0-24-31 52.6 52.6 0 0 0-47-2.8c-1.6.8-3.4 1.5-5 1.3-2.5-.2-2.8-4.2-.6-5.2 8-4 16.5-5.6 25.4-6.4a217 217 0 0 0-72-146.4c-4.4-4-8.7-8.1-13.9-11.3Zm107.6 196.2c2-1.2 1.3-5.1-1.4-5-2 0-4.2.8-6.2 1.6l-1.4.4a95.1 95.1 0 0 0-25.5 12.4c-2.2 2-2.2 4.4.1 6.2a92 92 0 0 0 5.2 2.8 36 36 0 0 1 13 9.2c-.2 1.9-2 3.4-3.4 4.5l-.2.2c-3.9 3-8.8 5-13.6 7-2.5 1-4.9 2-7.1 3.1-1.7.8-2.6 2.2-1.6 3.9 1 2 3.2 1.1 5 .5l.6-.2 5.4-2.3c5.4-2.3 11-4.5 15.4-8 2.7-2.1 5.1-5.1 5.4-8.7-.5-3.4-2.7-5.7-5.3-7.8a83 83 0 0 0-11.6-7.2l-1.1-.6c5.4-3 10.8-5.6 16.6-7.7l5-1.7a52 52 0 0 0 6.7-2.6Z" fill="#f2d3b1"></path>
<g transform="translate(226 420)"><g clip-path="url(#zavi-l)"><circle r="57" fill="#101010"></circle><circle r="50" fill="#fff"></circle><circle data-z="pupilL" r="23" fill="#101010"></circle><path data-z="lowL" fill="#f2d3b1" stroke="#101010" stroke-width="7"></path><path data-z="topL" fill="#f2d3b1" stroke="#101010" stroke-width="7"></path></g></g>
<g transform="translate(400 407)"><g clip-path="url(#zavi-r)"><circle r="67" fill="#101010"></circle><circle r="60" fill="#fff"></circle><circle data-z="pupilR" r="25" fill="#101010"></circle><path data-z="lowR" fill="#f2d3b1" stroke="#101010" stroke-width="7"></path><path data-z="topR" fill="#f2d3b1" stroke="#101010" stroke-width="7"></path></g></g>
<path data-z="browL" d="M-46 6Q-4 -20 44 -4" fill="none" stroke="#101010" stroke-width="15" stroke-linecap="round"></path><path data-z="browR" d="M-46 0Q4 -22 52 4" fill="none" stroke="#101010" stroke-width="15" stroke-linecap="round"></path>
<g data-z="mouthAt"><path data-z="mouth" fill="#8f2e45"></path><g clip-path="url(#zavi-m)"><ellipse data-z="tongue" rx="46" ry="30" fill="#ea869e"></ellipse><path data-z="teeth" fill="#fff"></path></g><path data-z="mouth" fill="none" stroke="#101010" stroke-width="8" stroke-linejoin="round"></path></g>
<g transform="translate(-161 -83)"><path d="M577 186c12.6.5 25 2.9 36.7 7.3 19.3 7.5 37 19.8 51.1 34.9 10 10.3 18.5 22.2 28.2 32.8a98 98 0 0 0 18 15c9.3 6 20.4 8.5 30.9 12 11.4 3.5 22.5 8 32.5 14.6 16 10.6 28 27.7 34 45.9a80.7 80.7 0 0 1 3.3 42.2c-.5 2-4 2.4-4.9.4-1.5-3.1-2.5-6.5-4.3-9.6a99 99 0 0 0-19.1-23.6 47 47 0 0 1 6.3 40.6c-2.2 7-6.9 12.2-11.8 17.5 1 5 2.4 9.9 2.8 15a39 39 0 0 1-4 21.6c-1.9 3.6-3.9 8.2-7.2 10.8-2.4 1-5.6-1.4-8-2a31.3 31.3 0 0 0-13.5-1.6c-1 1.2-1.6 2.6-2.3 3.9-6.3 12.6-14 24.5-22 36a136 136 0 0 1-30 31c-3.4 2.2-8.1 5-12.1 2.7-3.6-2.5-3.4-8-3-12 2.1-16.2 1.1-33.1 1.3-49.7a81.8 81.8 0 0 1-39.2-10.4 90.3 90.3 0 0 1-47.1-75.4 83.7 83.7 0 0 1-35.8 15.7c-3 .5-7.2 1.4-10-.4-1.4-2.2-.6-3.6 1-5.3a88.5 88.5 0 0 0 26.1-42 42.6 42.6 0 0 0-7-37.8 45 45 0 0 0-25.7-14.7 75.2 75.2 0 0 0-33.2.8c-1.8.3-3.3 1-5 0-2-2.1-1.3-4.4-1.2-7A108.9 108.9 0 0 0 473 310c-1.7 1.1-3 2-5 1.2-3-1.3-5.3-4.2-8.1-6a85 85 0 0 0-32.8-12c3 2.7 6.5 5.4 9.1 8.6 1.3 1.7 1.7 3.9 0 5.5-1.7 1-4.2.7-6.2.8-12.1-.1-25 .4-36.5 4.5-2.9 2.1-4.7 6.3-6.6 9.3a141.4 141.4 0 0 0-18.8 74.1c-.1 1.5 0 3-.9 4.2-2.4 1.4-4.1 0-6.2-1.1-6.5-4-12.8-8.9-17.7-14.8a45.6 45.6 0 0 1-24.5 22.6c-3 8.2-4 17.4-5.9 26.1-1 4.7-1.2 9.6-2.3 14.3-.6 2.4-3.5 2.9-4.9.8-8.8-11.7-10.6-25.5-12.6-39.6-4.5-1.1-8.7-2.5-12.4-5.2-2.3-1.7-5.2-4.2-5.3-7.3-.2-1.6 1.9-2.7 3-3.7 3.7-2.7 7-5.8 10.4-8.9-9-3-16.3-9.6-19.8-18.5a49.3 49.3 0 0 1 1.7-36.2A87.2 87.2 0 0 1 308 287a71.2 71.2 0 0 1 30-9.3c2.5-12.2 6.5-24 12.7-35a93.2 93.2 0 0 1 95.3-46.5 115 115 0 0 1 53.2 23.2c6.4-5.8 13-11.3 20.3-15.8A108 108 0 0 1 577 186Z" fill="#000"></path><g fill="#3e2b26"><path d="M574 191.8a107 107 0 0 1 40.2 8 135 135 0 0 1 45.5 31.5c11.2 11 20.2 24.6 31.2 35.8 8.1 8 17.1 15.2 27.9 19.3 14.8 5.8 30.2 8.7 44.4 16.4a77.3 77.3 0 0 1 26.1 21.8 89.1 89.1 0 0 1 18.1 53.5c-9-14.4-21.7-28.9-37.4-36.1-2.3-1.2-5 .4-4.4 3 1.2 2.4 3.4 4.3 5.1 6.2 4.4 4.7 8.8 9.8 11.5 15.6 4.6 9.6 5.1 21 1.6 31-1.8 5.2-5.3 9-9 13-1.3 1.6-3.2 2.8-2.4 5.1 2 8.8 4 16.9 2.2 26-1.5 5.6-4.2 11-7.4 15.8-5.4-2-10.6-3.2-16.4-3.6.3-1.7 1-3.6.4-5.1-1-1.1-2.5-1.8-3.9-.7-1 1-1.7 2.5-2.3 3.8-7.6 16.3-17 31.7-27.6 46.4-5.2 6.9-11 13.6-17.4 19.5a56 56 0 0 1-15.3 10.9c-1-4.7 0-9 .2-13.7.6-8.7 1-17.5.6-26.2-.4-5.9-.3-11.7-.3-17.6a60.6 60.6 0 0 0 39.2-18.2c1.7-2 1.1-4.4-1.5-5a38.3 38.3 0 0 1-14-6.6c8.5.3 16.9-.5 24.8-3.8A45 45 0 0 0 758 416a40 40 0 0 0 3-24c-.4-2.8-4.1-4.2-5.2-1 .6 7.7 1.2 15-2.6 22.2-8 16.7-28.6 24.7-46.2 22.3-2.2-.3-5.2-2-7.2-.8-.5.7-.9 1.4-1 2.3 3.6 8 10.6 12 18.3 15.3a58.1 58.1 0 0 1-47 13 85.5 85.5 0 0 1-65.6-53.8c-3.9-9.8-5.3-20-5.4-30.5 0-2.8-3.2-4.2-5.3-2.1a76.3 76.3 0 0 1-36.7 17 101 101 0 0 0 20.3-30.7 62 62 0 0 0 4.4-31.2c-1.3-9.3-5.5-18-12.2-24.6a53.7 53.7 0 0 0-33.6-14.8 84.3 84.3 0 0 0-26.9 1.7c.5-2.3 1.9-4.4.2-6.5-1.4-1.9-4.2-.8-6.1-.5a111 111 0 0 0-33.6 16.5C457 293.5 437 288.3 420 286.3c-17.2-2-35.1-.7-51.8 4a80.7 80.7 0 0 0-14.3 5.5c-2.2 1.1-2.1 4.4.2 5.2 1.2.7 2.9-.4 4-.8 15.7-7.1 34-9.3 51-9 3.1.2 7 0 9.7 2.1 3.8 2.8 7.2 6.2 10.8 9.3a105 105 0 0 0-37 4.2c-3.7 1.6-6 5.4-8.1 8.7-5 8.2-9.8 17-13.1 26-6.3 16.5-9 34.4-9.2 52-7-4.6-14-10.2-18-17.7-1.6-2.7-2.5-5.6-3.6-8.5-1-2.1-4.5-2-4.9.7-.4 3.7 2.2 8 4 11.1-3 8-8.6 14.4-15.7 19-7 4.3-14.9 5.5-23 5.2-7.1.1-13.8-1.9-19.3-6.5 4.5-4.1 9.6-7.9 13.7-12.4a3 3 0 0 0-.2-4.8c-2-1-4.3-1.6-6.4-2.4a25.7 25.7 0 0 1-14.1-13.7 38 38 0 0 1-1.7-22.7 73.8 73.8 0 0 1 22-36.9 69.8 69.8 0 0 1 43-20.1c1.6-.2 3.1-.3 4.5-1.3 1.4-2.2 1.6-5.4 2.2-8 3-13.1 8.3-25.8 16-36.7a86.7 86.7 0 0 1 84.7-35.9 109 109 0 0 1 49.4 21.4c-1.4 1.7-5.6 3.9-4.4 6.5.3 1.5 2.4 2 3.5 1.1 5.6-3.8 10.3-9 15.7-13.3 18.2-14.8 40.7-25 64.4-25.8Z"></path><path d="M298.6 409.2c4.7 0 9.4 0 14-1-2.6 9.9-4.2 20-6.3 30a86.2 86.2 0 0 1-7.7-29Z"></path></g></g>
</g>
<g fill="none" stroke-linecap="round" stroke-linejoin="round">
<g data-z="handL"><path data-z="fingersL" stroke="#101010" stroke-width="11"></path><circle cx="3" r="9.4" fill="#101010"></circle><circle cx="3" r="7.2" fill="#f2d3b1"></circle><path data-z="fingersL" stroke="#f2d3b1" stroke-width="6.6"></path></g>
<path data-z="armL" stroke="#101010" stroke-width="22"></path><path data-z="armL" stroke="#f58a4b" stroke-width="17.4"></path><path data-z="cuffL" stroke="#dd6d2d" stroke-width="17.4" stroke-linecap="butt"></path>
</g>
</svg>`;
const drawn = {"mouth": "d", "shadow": "transform", "legR": "d", "legL": "d", "shoeR": "transform", "shoeL": "transform", "torso": "transform", "handR": "transform", "fingersR": "d", "armR": "d", "cuffR": "d", "head": "transform", "pupilL": "transform", "lowL": "d", "topL": "d", "pupilR": "transform", "lowR": "d", "topR": "d", "browL": "transform", "browR": "transform", "mouthAt": "transform", "tongue": "transform", "teeth": "d", "handL": "transform", "fingersL": "d", "armL": "d", "cuffL": "d"};
const zavi = (() => {
  const quiet = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  let body = null, parts = [], mood = 'idle', loop = false, start = 0, last = null, timer = 0, waiting = 0;
  const time = () => performance.now() / 1000;
  function draw(t) {
    const now = frame(mood, t); last = poseAt(mood, t);
    for (const [node, name] of parts) node.setAttribute(drawn[name], now[name]);
  }
  function tick() {
    timer = 0; if (!body?.isConnected) return;
    if (quiet()) { draw(MOODS[mood].still); return; }
    const t = time() - start;
    if (!loop && mood !== 'idle' && t >= MOODS[mood].end) { play('idle'); return; }
    draw(t); timer = requestAnimationFrame(tick);
  }
  function play(next, again = false) {
    clearTimeout(waiting); glideFrom = quiet() ? null : last; mood = next; loop = again; start = time();
    if (!timer) tick();
  }
  return {
    slot: loopMood => `<div class="zavi" aria-hidden="true" ${loopMood ? `data-loop="${loopMood}"` : ''}></div>`,
    stand(root) {
      const slot = root.querySelector?.('.zavi'); if (!slot) return;
      if (!body) {
        const box = document.createElement('div'); box.innerHTML = drawing; body = box.firstElementChild;
        parts = [...body.querySelectorAll('[data-z]')].map(node => [node, node.dataset.z]);
      }
      slot.append(body);
      if (slot.dataset.loop) play(slot.dataset.loop, true); else if (loop) play('idle');
      if (!timer) tick();
    },
    say(next, delay = 0) { clearTimeout(waiting); if (!body) return; if (delay && !quiet()) waiting = setTimeout(play, delay, next); else play(next); },
    // Leaves a still picture behind, so he can already stand on the next screen
    leaveCopy(root) { const slot = root.querySelector?.('.zavi'); if (slot && body && slot.contains(body)) slot.replaceChildren(body.cloneNode(true)); },
    get mood() { return mood; },
  };
})();
