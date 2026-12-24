// The room on the front page: 48 pictures of the same model, once by lamp light and once by flashlight. The light follows the pointer.
(() => {
const TEXT = {
  tv: ["The television", "Cardboard, with a picture of hills glued to the front. It has never been on.", "Fake."],
  books: ["The bookshelf", "One long painted board, cut to look like books.", "Fake."],
  fruit: ["The fruit bowl", "Wax. Somebody once tried to bite the green one.", "Fake."],
  sign: ["The sales sign", "MODEL HOME. EST. 2016. The builder went under years ago.", "Nobody has ever lived here."],
  body: ["Denise", "At the foot of the stairs. The report says she tripped coming down in the dark.", "The police stopped looking here."],
  bag: ["Behind the sofa", "A sleeping bag and a pillow, where you cannot see them from the street.", "Somebody has been living here."],
  lunch: ["A sandwich in wax paper", "Still sealed. Somebody meant it for somebody.", "A clue. Not the wrong thing."],
  heater: ["A space heater", "Turned to the wall, so the glow would not show.", "Somebody has been living here."],
  pineapple: ["The pineapple", "Real brass, and heavy. The base is worn smooth, as if somebody has polished it for years.", "You are good at this. Don’t tell the others."]
};
const N = 48, calm = matchMedia("(prefers-reduced-motion: reduce)").matches, cv = document.getElementById("room"), c = cv.getContext("2d"), light = document.createElement("canvas"), l = light.getContext("2d");
const slip = document.getElementById("slip"), tally = document.getElementById("tally"), pics = { n: [], f: [] }, seen = new Set();
let at = 23, aim = 23, bx = .56, by = .55, tx = .56, ty = .55, down = null, touched = 0, last = "", visible = true;
light.width = light.height = cv.width = cv.height = 960;
const load = (k, i) => new Promise(ok => { const im = new Image(); im.onload = () => { pics[k][i] = im; last = ""; ok(); }; im.onerror = ok; im.src = `play/${k}${String(i).padStart(2, "0")}.webp`; });
const nearest = (k, i) => { for (let d = 0; d < N; d++) { if (pics[k][i - d]) return pics[k][i - d]; if (pics[k][i + d]) return pics[k][i + d]; } };
(async () => { await Promise.all([load("n", 23), load("f", 23)]); cv.classList.add("on"); const order = [...Array(N).keys()].sort((a, b) => Math.abs(a - 23) - Math.abs(b - 23)); for (let k = 0; k < order.length; k += 4) await Promise.all(order.slice(k, k + 4).flatMap(i => [load("n", i), load("f", i)])); })();
function draw() {
  const i = Math.round(at), key = `${i} ${bx.toFixed(3)} ${by.toFixed(3)}`; if (key === last) return; const n = nearest("n", i), f = nearest("f", i); if (!n || !f) return; last = key;
  c.globalAlpha = 1; c.fillStyle = "#050608"; c.fillRect(0, 0, 960, 960); c.globalAlpha = .56; c.drawImage(n, 0, 0, 960, 960); c.globalAlpha = 1;
  const x = bx * 960, y = by * 960, r = 200, g = l.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, "#fff"); g.addColorStop(.62, "#fffe"); g.addColorStop(.8, "#fff7"); g.addColorStop(1, "#fff0");
  l.globalCompositeOperation = "source-over"; l.clearRect(0, 0, 960, 960); l.drawImage(f, 0, 0, 960, 960); l.globalCompositeOperation = "destination-in"; l.fillStyle = g; l.fillRect(0, 0, 960, 960);
  c.drawImage(light, 0, 0); c.globalCompositeOperation = "lighter"; const w = c.createRadialGradient(x, y, 0, x, y, r); w.addColorStop(0, "rgba(255,205,130,.13)"); w.addColorStop(1, "rgba(255,205,130,0)"); c.fillStyle = w; c.fillRect(0, 0, 960, 960); c.globalCompositeOperation = "source-over";
}
function step(t) {
  if (visible) {
    if (!touched && !calm) { aim = 23 + Math.sin(t / 5200) * 7; tx = .53 + Math.sin(t / 3100) * .2; ty = .52 + Math.sin(t / 2300 + 1) * .1; }
    at += (aim - at) * (calm ? 1 : .16); bx += (tx - bx) * (calm ? 1 : .22); by += (ty - by) * (calm ? 1 : .22); draw();
  }
  requestAnimationFrame(step);
}
requestAnimationFrame(step); new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(cv);
const spot = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
cv.addEventListener("pointermove", e => { [tx, ty] = spot(e); if (!touched) touched = 1; if (down) { aim = Math.max(0, Math.min(N - 1, down.at - (e.clientX - down.x) / cv.clientWidth * 60)); if (Math.abs(e.clientX - down.x) + Math.abs(e.clientY - down.y) > 8) { down.moved = true; slip.classList.remove("on"); } } });
cv.addEventListener("pointerdown", e => { touched = 1; down = { x: e.clientX, y: e.clientY, at: aim = Math.round(at), moved: false }; [tx, ty] = spot(e); try { cv.setPointerCapture(e.pointerId); } catch {} });
cv.addEventListener("pointercancel", () => { down = null; });
cv.addEventListener("pointerup", e => { const d = down; down = null; if (!d || d.moved) return; const [x, y] = spot(e), i = Math.round(at); let best = null, far = 1; for (const k in HOT) { const [hx, hy, r, ok] = HOT[k][i]; const q = Math.hypot(hx - x, hy - y) / Math.max(r, .03); if (ok && q < 1.25 && q < far) { far = q; best = k; } } best ? tell(best, x, y) : slip.classList.remove("on"); });
function tell(k, x, y) {
  const [title, text, note] = TEXT[k]; seen.add(k); slip.innerHTML = ""; for (const [tag, s] of [["b", title], ["p", text], ["em", note]]) { const e = document.createElement(tag); e.textContent = s; slip.append(e); }
  slip.classList.toggle("yes", k === "pineapple"); slip.style.setProperty("--x", Math.max(24, Math.min(76, x * 100)) + "%"); slip.style.setProperty("--y", (y > .52 ? y * 100 - 7 : y * 100 + 7) + "%"); slip.classList.toggle("up", y > .52); slip.classList.remove("on"); void slip.offsetWidth; slip.classList.add("on");
  tally.textContent = seen.has("pineapple") ? "You have seen it." : `${seen.size} of ${Object.keys(TEXT).length} looked at. ${seen.size < 3 ? "Keep going." : "It is still in there."}`;
}
cv.addEventListener("keydown", e => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); touched = 1; aim = Math.max(0, Math.min(N - 1, aim + (e.key === "ArrowLeft" ? 3 : -3))); } });
document.querySelectorAll("[data-look]").forEach(b => b.addEventListener("click", () => { touched = 1; const k = b.dataset.look, h = HOT[k][Math.round(at)]; [tx, ty] = h; tell(k, h[0], h[1]); }));
})();
