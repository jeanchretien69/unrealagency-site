// 💪 Gym tab for members.html — exercises + little drawings of each movement.
// To add an exercise: push a new object in EXERCISES (same shape as the others).

// ---------- tiny stick-figure drawing helpers (viewBox 220 x 140) ----------
const P = (pts, cls = 'b', w = 5) => `<polyline class="${cls}" points="${pts.map(p => p.join(',')).join(' ')}" stroke-width="${w}"/>`;
const arrow = (x1, y1, x2, y2) => `<line class="ar" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" marker-end="url(#gyA)"/>`;
const hl = (x, y, r) => `<circle class="hl" cx="${x}" cy="${y}" r="${r}"/>`;
const dot = (x, y, r = 4) => `<circle class="eq f2" cx="${x}" cy="${y}" r="${r}"/>`;
const bell = (x, y, vertical = true) => vertical
  ? `<line class="eq" stroke-width="5" x1="${x}" y1="${y - 7}" x2="${x}" y2="${y + 7}"/><line class="eq" stroke-width="2" x1="${x - 4}" y1="${y}" x2="${x + 4}" y2="${y}"/>`
  : `<line class="eq" stroke-width="5" x1="${x - 7}" y1="${y}" x2="${x + 7}" y2="${y}"/>`;
const floor = (y = 124) => `<line class="ground" x1="6" y1="${y}" x2="214" y2="${y}"/>`;
const svg = inner => `<svg viewBox="0 0 220 140" xmlns="http://www.w3.org/2000/svg" role="img"><defs><marker id="gyA" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0,0 L8,4 L0,8 z" fill="#e2367f"/></marker></defs>${inner}</svg>`;

// side view figure. pose: {h, s, p, arms:[[e,w],..], legs:[[k,f],..], under, over}
// index 0 = near limb (dark), index 1 = far limb (light)
function side(o) {
  let out = floor(o.floor || 124) + (o.under || '');
  const limb = (from, [a, b], far) => P([from, a, b], far ? 'b far' : 'b', far ? 4 : 5);
  (o.legs || []).slice(1).forEach(l => out += limb(o.p, l, true));
  (o.arms || []).slice(1).forEach(a => out += limb(o.s, a, true));
  out += P([o.p, o.s], 'b', 6);
  (o.legs || []).slice(0, 1).forEach(l => out += limb(o.p, l, false));
  (o.arms || []).slice(0, 1).forEach(a => out += limb(o.s, a, false));
  out += P([o.s, o.h], 'b', 4);
  out += `<circle class="head" cx="${o.h[0]}" cy="${o.h[1]}" r="9"/>`;
  if (o.hl) out += hl(...o.hl);
  return svg(out + (o.over || ''));
}

// ---------- the exercises ----------
export const EXERCISES = [
  {
    name: 'Bird dogs', area: 'Lower back', icon: '🐕',
    works: ['Lower back (erectors)', 'Glutes', 'Abs', 'Shoulders'],
    steps: ['Start on all fours: hands under shoulders, knees under hips, back flat.', 'Tighten your abs. Reach one arm forward and the opposite leg back until they are in line with your body.', 'Hold 1–2 seconds without twisting your hips, then come back slowly.', 'Switch sides.'],
    reps: '3 × 8–10 per side', tip: 'Imagine a glass of water on your lower back — it must not spill. Go slow.',
    frames: [
      ['Start', side({ h: [50, 66], s: [68, 74], p: [130, 76], arms: [[[68, 98], [68, 122]], [[68, 98], [68, 122]]], legs: [[[130, 120], [162, 122]], [[130, 120], [162, 122]]], hl: [100, 76, 16] })],
      ['Reach', side({ h: [50, 66], s: [68, 74], p: [130, 76], arms: [[[48, 73], [26, 72]], [[68, 98], [68, 122]]], legs: [[[130, 120], [162, 122]], [[156, 76], [186, 78]]], hl: [100, 76, 16], over: arrow(150, 56, 196, 60) })],
    ],
  },
  {
    name: 'Glute bridges', area: 'Lower back', icon: '🍑',
    works: ['Glutes', 'Hamstrings', 'Lower back', 'Core'],
    steps: ['Lie on your back, knees bent, feet flat and hip-width apart.', 'Push through your heels and squeeze your glutes to lift your hips.', 'Stop when shoulders, hips and knees form a straight line. Pause 1–2 seconds.', 'Lower slowly, without dropping.'],
    reps: '3 × 12–15', tip: 'Ribs down, don\'t over-arch your lower back — the glutes do the work, not the back.',
    frames: [
      ['Start', side({ h: [40, 112], s: [56, 114], p: [118, 114], arms: [[[80, 116], [104, 116]]], legs: [[[146, 82], [160, 116]]] })],
      ['Top', side({ h: [40, 112], s: [56, 114], p: [118, 84], arms: [[[80, 116], [104, 116]]], legs: [[[150, 70], [160, 116]]], hl: [120, 86, 16], over: arrow(118, 60, 118, 36) })],
    ],
  },
  {
    name: 'Planks', area: 'Lower back', icon: '🧱',
    works: ['Core (abs + obliques)', 'Lower back', 'Glutes', 'Shoulders'],
    steps: ['Forearms on the floor, elbows right under your shoulders.', 'Legs straight, up on your toes. Body in one straight line from head to heels.', 'Squeeze abs and glutes, keep breathing, look at the floor.', 'Stop when your hips start to sag.'],
    reps: '3 × 20–40 seconds', tip: 'Shorter holds with perfect form beat long holds with a sagging back.',
    frames: [
      ['✅ Good', side({ h: [36, 84], s: [52, 88], p: [118, 102], arms: [[[54, 116], [30, 118]]], legs: [[[155, 111], [190, 119]]], hl: [118, 102, 16], floor: 121 })],
      ['❌ Hips sag', side({ h: [36, 84], s: [52, 88], p: [118, 113], arms: [[[54, 116], [30, 118]]], legs: [[[155, 116], [190, 119]]], floor: 121, over: arrow(118, 70, 118, 92) })],
    ],
  },
  {
    name: 'Dead bugs', area: 'Lower back', icon: '🪲',
    works: ['Deep core (transverse abs)', 'Hip flexors', 'Lower back stability'],
    steps: ['Lie on your back, arms straight up, knees bent at 90° above your hips.', 'Press your lower back into the floor and keep it there.', 'Slowly lower one arm overhead and the opposite leg straight out, just above the floor.', 'Come back to the middle and switch sides.'],
    reps: '3 × 8–10 per side', tip: 'If your lower back lifts off the floor, you went too far — shrink the movement.',
    frames: [
      ['Start', side({ h: [42, 112], s: [58, 114], p: [116, 114], arms: [[[58, 90], [58, 66]], [[58, 90], [58, 66]]], legs: [[[116, 76], [146, 76]], [[116, 76], [146, 76]]], hl: [88, 114, 16] })],
      ['Extend', side({ h: [42, 112], s: [58, 114], p: [116, 114], arms: [[[38, 98], [14, 102]], [[58, 90], [58, 66]]], legs: [[[116, 76], [146, 76]], [[148, 100], [180, 106]]], hl: [88, 114, 16], over: arrow(150, 60, 150, 84) })],
    ],
  },
  {
    name: 'Light back extensions', area: 'Lower back', icon: '🔼',
    works: ['Lower back (erectors)', 'Glutes', 'Hamstrings'],
    steps: ['Set the bench so the pad sits just under your hips and your heels are locked in. Arms crossed on your chest.', 'Bend at the hips and lower your torso with control.', 'Raise until your body is in a straight line — don\'t go past it.', 'Light or no weight. Slow up, slow down.'],
    reps: '2–3 × 10–12', tip: 'Stop at a straight line. Arching higher stresses the spine instead of strengthening it.',
    frames: [
      ['Down', side({ h: [52, 104], s: [66, 96], p: [104, 66], arms: [[[76, 102], [86, 94]]], legs: [[[127, 85], [150, 104]]], under: `<line class="eq" stroke-width="9" x1="104" y1="83" x2="120" y2="65"/><line class="eq" x1="112" y1="80" x2="112" y2="124"/><circle class="eq f2" cx="152" cy="106" r="5"/>` })],
      ['Up', side({ h: [52, 24], s: [63, 33], p: [104, 66], arms: [[[70, 42], [80, 36]]], legs: [[[127, 85], [150, 104]]], hl: [84, 50, 14], under: `<line class="eq" stroke-width="9" x1="104" y1="83" x2="120" y2="65"/><line class="eq" x1="112" y1="80" x2="112" y2="124"/><circle class="eq f2" cx="152" cy="106" r="5"/>`, over: arrow(40, 70, 40, 40) })],
    ],
  },
  {
    name: 'Seated cable rows', area: 'Upper back', icon: '🚣',
    works: ['Mid back (rhomboids, traps)', 'Lats', 'Rear delts', 'Biceps'],
    steps: ['Sit tall, feet on the plate, knees slightly bent. Grab the handle with arms straight.', 'Pull the handle to your lower ribs and squeeze your shoulder blades together.', 'Pause 1 second, then let the handle go back slowly with your arms straight.', 'Don\'t swing your body back and forth.'],
    reps: '3 × 10–12', tip: 'Think "elbows to the back pockets", not "hands to the belly".',
    frames: [
      ['Start', side({ h: [110, 40], s: [110, 56], p: [116, 98], arms: [[[88, 60], [64, 64]]], legs: [[[80, 90], [62, 112]]], under: `<line class="eq" x1="96" y1="102" x2="136" y2="102"/><line class="eq" stroke-width="3" x1="54" y1="96" x2="54" y2="124"/><rect class="eq" x="4" y="38" width="9" height="74" rx="2"/><line class="eq" stroke-width="1.5" x1="64" y1="64" x2="14" y2="64"/>`, hl: [112, 66, 14] })],
      ['Pull', side({ h: [114, 40], s: [114, 56], p: [116, 98], arms: [[[134, 70], [98, 72]]], legs: [[[80, 90], [62, 112]]], under: `<line class="eq" x1="96" y1="102" x2="136" y2="102"/><line class="eq" stroke-width="3" x1="54" y1="96" x2="54" y2="124"/><rect class="eq" x="4" y="38" width="9" height="74" rx="2"/><line class="eq" stroke-width="1.5" x1="98" y1="72" x2="14" y2="64"/>`, hl: [114, 66, 14], over: arrow(80, 50, 130, 50) })],
    ],
  },
  {
    name: 'Face pulls', area: 'Upper back', icon: '🎯',
    works: ['Rear delts', 'Mid + lower traps', 'Rotator cuff'],
    steps: ['Set the cable at upper-chest/face height with a rope. Step back so your arms are straight.', 'Pull the rope toward your face with your elbows high and wide, hands finishing next to your ears.', 'Squeeze your shoulder blades together and rotate your hands outward.', 'Return slowly.'],
    reps: '3 × 12–15 (light)', tip: 'Light weight, perfect form. This is the best "posture" exercise on the list.',
    frames: [
      ['Start', side({ h: [112, 22], s: [112, 38], p: [112, 72], arms: [[[88, 38], [64, 38]]], legs: [[[112, 98], [110, 124]]], under: `<line class="eq" stroke-width="4" x1="10" y1="14" x2="10" y2="124"/><line class="eq" stroke-width="1.5" x1="64" y1="38" x2="12" y2="34"/>`, hl: [114, 40, 10] })],
      ['Pull', side({ h: [112, 22], s: [112, 38], p: [112, 72], arms: [[[88, 40], [101, 24]]], legs: [[[112, 98], [110, 124]]], under: `<line class="eq" stroke-width="4" x1="10" y1="14" x2="10" y2="124"/><line class="eq" stroke-width="1.5" x1="101" y1="24" x2="12" y2="34"/>`, hl: [114, 40, 10], over: arrow(70, 56, 94, 40) })],
    ],
  },
  {
    name: 'Reverse flys', area: 'Upper back', icon: '🦅',
    works: ['Rear delts', 'Rhomboids', 'Mid traps'],
    steps: ['Hinge forward at the hips with a flat back, light dumbbells hanging, elbows slightly bent.', 'Raise your arms out to the sides until they reach shoulder height.', 'Squeeze your shoulder blades together at the top.', 'Lower slowly. Don\'t swing or use your lower back.'],
    reps: '3 × 12–15 (light)', tip: 'Start really light — the rear delts are small and tire fast.',
    // front view
    frames: [
      ['Start', svg(floor() + P([[100, 76], [100, 100], [98, 124]], 'b far', 4) + P([[120, 76], [120, 100], [122, 124]], 'b far', 4) + P([[110, 76], [110, 58]], 'b', 6) + P([[88, 58], [132, 58]], 'b', 7) + P([[88, 58], [86, 96]], 'b', 5) + P([[132, 58], [134, 96]], 'b', 5) + bell(86, 100) + bell(134, 100) + `<circle class="head" cx="110" cy="46" r="8"/>` + hl(110, 62, 18))],
      ['Fly', svg(floor() + P([[100, 76], [100, 100], [98, 124]], 'b far', 4) + P([[120, 76], [120, 100], [122, 124]], 'b far', 4) + P([[110, 76], [110, 58]], 'b', 6) + P([[88, 58], [132, 58]], 'b', 7) + P([[88, 58], [48, 56]], 'b', 5) + P([[132, 58], [172, 56]], 'b', 5) + bell(46, 56, true) + bell(174, 56, true) + `<circle class="head" cx="110" cy="46" r="8"/>` + hl(110, 62, 18) + arrow(80, 42, 56, 42) + arrow(140, 42, 164, 42))],
    ],
  },
  {
    name: 'Lat pulldowns', area: 'Upper back', icon: '⬇️',
    works: ['Lats', 'Biceps', 'Rear delts', 'Mid traps'],
    steps: ['Sit with thighs under the pad. Grab the bar slightly wider than your shoulders.', 'Chest up, lean back just a little.', 'Pull the bar down to your upper chest, driving your elbows down and back.', 'Let the bar rise slowly until your arms are straight. Never pull behind your neck.'],
    reps: '3 × 8–12', tip: 'Lead with your elbows, not your hands — it keeps the work in your back instead of your arms.',
    frames: [
      ['Start', side({ h: [112, 40], s: [112, 56], p: [116, 100], arms: [[[104, 32], [96, 8]]], legs: [[[84, 92], [82, 124]]], under: `<line class="eq" x1="92" y1="104" x2="136" y2="104"/><line class="eq" stroke-width="6" x1="80" y1="84" x2="106" y2="86"/><line class="eq" stroke-width="1.5" x1="96" y1="8" x2="84" y2="0"/>`, over: dot(96, 8) })],
      ['Pull', side({ h: [116, 40], s: [116, 56], p: [118, 100], arms: [[[112, 82], [98, 58]]], legs: [[[84, 92], [82, 124]]], under: `<line class="eq" x1="92" y1="104" x2="136" y2="104"/><line class="eq" stroke-width="6" x1="80" y1="84" x2="106" y2="86"/><line class="eq" stroke-width="1.5" x1="98" y1="58" x2="84" y2="0"/>`, hl: [116, 68, 14], over: dot(98, 58) + arrow(70, 20, 70, 56) })],
    ],
  },
  {
    name: 'Thoracic mobility exercises', area: 'Upper back', icon: '🌀',
    works: ['Mid back (thoracic spine)', 'Shoulders', 'Chest'],
    steps: ['Lie with a foam roller across your mid back (under your shoulder blades), knees bent, hands behind your head.', 'Support your head and gently extend your upper back over the roller. Hold 2–3 seconds.', 'Come back up, move the roller up or down a hand-width, repeat.', 'Other options: open-book rotations and cat-cow.'],
    reps: '8–10 reps per spot', tip: 'Keep your ribs down and stay off your lower back. It should feel like a stretch, never pain.',
    frames: [
      ['Start', side({ h: [56, 96], s: [78, 102], p: [132, 116], arms: [[[66, 88], [56, 92]]], legs: [[[160, 90], [172, 116]]], under: `<circle class="eq" cx="76" cy="113" r="10"/>`, hl: [80, 104, 12] })],
      ['Extend', side({ h: [52, 108], s: [78, 104], p: [132, 116], arms: [[[62, 96], [52, 102]]], legs: [[[160, 90], [172, 116]]], under: `<circle class="eq" cx="76" cy="113" r="10"/>`, hl: [80, 106, 12], over: arrow(70, 70, 54, 88) })],
    ],
  },
];

// ---------- styles ----------
const CSS = `
.gy-top{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:14px}
.gy-chip{border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:99px;padding:8px 14px;font:600 13px var(--body);cursor:pointer}
.gy-chip.on{background:var(--pink-deep);border-color:var(--pink-deep);color:#fff}
.gy-prog{flex:1 1 180px;min-width:150px}
.gy-prog small{display:block;color:var(--muted);font-size:12px;margin-bottom:4px}
.gy-bar{height:8px;border-radius:99px;background:var(--line);overflow:hidden}
.gy-bar i{display:block;height:100%;width:0;background:var(--pink);transition:width .3s}
.gy-note{background:var(--blush);border:1px solid var(--line);border-radius:14px;padding:12px 14px;font-size:13px;color:var(--muted);margin-bottom:16px}
.gy-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(310px,1fr));gap:14px}
.gy-card.done{border-color:var(--ok);background:linear-gradient(0deg,var(--okbg),var(--okbg)) ,var(--card)}
.gy-h{display:flex;align-items:center;gap:10px;margin-bottom:10px}
.gy-h h3{margin:0;font-size:17px;flex:1}
.gy-tag{font-size:11px;font-weight:700;border-radius:99px;padding:3px 9px;background:var(--blush);color:var(--pink-deep);border:1px solid var(--line);white-space:nowrap}
.gy-fr{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px}
.gy-fr figure{margin:0;border:1px solid var(--line);border-radius:12px;background:var(--surface);overflow:hidden}
.gy-fr figcaption{font-size:11px;font-weight:700;text-align:center;color:var(--muted);padding:4px 0 6px}
.gy-fr svg{display:block;width:100%;height:auto}
.gy-fr .b{stroke:var(--ink);fill:none;stroke-linecap:round;stroke-linejoin:round}
.gy-fr .far{stroke:var(--muted);opacity:.65}
.gy-fr .head{fill:var(--card);stroke:var(--ink);stroke-width:4}
.gy-fr .eq{stroke:var(--muted);fill:none;stroke-width:3;stroke-linecap:round}
.gy-fr .f2{fill:var(--muted)}
.gy-fr .ground{stroke:var(--line);stroke-width:2}
.gy-fr .hl{fill:var(--pink);opacity:.38;animation:gyp 1.6s ease-in-out infinite}
.gy-fr .ar{stroke:#e2367f;stroke-width:3;stroke-linecap:round}
@keyframes gyp{50%{opacity:.15}}
.gy-w{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}
.gy-w span{font-size:12px;background:var(--blush);border:1px solid var(--line);border-radius:99px;padding:3px 10px}
.gy-card ol{margin:0 0 10px;padding-left:20px;font-size:14px;line-height:1.45}
.gy-card ol li{margin-bottom:3px}
.gy-meta{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:6px;font-size:13px}
.gy-meta b{color:var(--pink-deep)}
.gy-tip{font-size:13px;color:var(--muted);margin:0 0 12px}
.gy-done{width:100%;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:12px;padding:11px;font:700 14px var(--body);cursor:pointer}
.gy-card.done .gy-done{background:var(--ok);border-color:var(--ok);color:#fff}
@media (max-width:640px){.gy-grid{grid-template-columns:1fr}}
`;

// ---------- the tab ----------
const todayKey = () => 'unreal-gym-' + new Date().toISOString().slice(0, 10);
const loadDone = () => { try { return JSON.parse(localStorage.getItem(todayKey()) || '[]'); } catch (e) { return []; } };
const saveDone = d => { try { localStorage.setItem(todayKey(), JSON.stringify(d)); } catch (e) {} };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function gymView() {
  const v = document.getElementById('view');
  if (!document.getElementById('gymCss')) { const st = document.createElement('style'); st.id = 'gymCss'; st.textContent = CSS; document.head.appendChild(st); }
  let area = 'All'; let done = loadDone();
  const areas = ['All', ...new Set(EXERCISES.map(e => e.area))];
  const draw = () => {
    const list = EXERCISES.filter(e => area === 'All' || e.area === area);
    const n = EXERCISES.filter(e => done.includes(e.name)).length;
    v.innerHTML = `
      <div class="gy-note">💪 Start with light resistance, 2–3 times per week. The goal isn't heavy weights — it's strengthening the right muscles progressively.</div>
      <div class="gy-top">${areas.map(a => `<button type="button" class="gy-chip ${a === area ? 'on' : ''}" data-a="${esc(a)}">${esc(a)}</button>`).join('')}
        <div class="gy-prog"><small>Today: ${n} / ${EXERCISES.length} done</small><div class="gy-bar"><i style="width:${EXERCISES.length ? n / EXERCISES.length * 100 : 0}%"></i></div></div></div>
      <div class="gy-grid">${list.map(e => `
        <div class="card gy-card ${done.includes(e.name) ? 'done' : ''}" data-n="${esc(e.name)}">
          <div class="gy-h"><span style="font-size:22px">${e.icon}</span><h3>${esc(e.name)}</h3><span class="gy-tag">${esc(e.area)}</span></div>
          <div class="gy-fr">${e.frames.map(([cap, art]) => `<figure>${art}<figcaption>${esc(cap)}</figcaption></figure>`).join('')}</div>
          <div class="gy-w">${e.works.map(w => `<span>${esc(w)}</span>`).join('')}</div>
          <ol>${e.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
          <div class="gy-meta"><span><b>Reps:</b> ${esc(e.reps)}</span></div>
          <p class="gy-tip">💡 ${esc(e.tip)}</p>
          <button type="button" class="gy-done">${done.includes(e.name) ? '✅ Done today' : 'Mark as done'}</button>
        </div>`).join('')}</div>`;
    v.querySelectorAll('.gy-chip').forEach(b => b.onclick = () => { area = b.dataset.a; draw(); });
    v.querySelectorAll('.gy-card').forEach(c => c.querySelector('.gy-done').onclick = () => {
      const k = c.dataset.n; done = done.includes(k) ? done.filter(x => x !== k) : [...done, k]; saveDone(done);
      const y = scrollY; draw(); scrollTo(0, y);
    });
  };
  draw();
}
