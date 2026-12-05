// NokshaIQ clickable prototype. Plain JS, no build step.
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const TODAY_W = weekOf(DEMO_TODAY);
const fmtDate = (d) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
const weekDate = (w) => new Date(YEAR_START.getTime() + w * 7 * 864e5);
const taka = (n) => "৳" + Math.round(n).toLocaleString("en-IN");
const fmtChange = (r) => r >= 2 ? "×" + r.toFixed(1) : (r >= 1 ? "+" : "−") + Math.abs(Math.round((r - 1) * 100)) + "%";
const DRIVERS = { mustard: ["falgun", "boishakh"], redwhite: ["boishakh", "puja"], redgreen: ["mar26", "dec16"], blackwhite: ["feb21"], mint: ["eidf", "eida"], maroon: ["puja"], silk: ["eidf", "puja"], block: ["falgun", "boishakh"], jamdani: ["eidf", "puja"], floral: ["falgun", "eidf"], full: ["eidf"], cotton: ["boishakh"] };
const nearestFest = (w, max = 2, key) => { let b = null, bd = max + 1e-9; FESTIVALS.filter((f) => !key || (DRIVERS[key] || []).includes(f.id)).forEach((f) => { const d = Math.abs(weekOf(f.date) - w); if (d <= bd) { bd = d; b = f; } }); return b; };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* ---------- router ---------- */
const VIEWS = ["home", "calendar", "forecast", "catalogue", "scan", "agent", "plan", "impact"];
const rendered = {};
function route() {
  const [view, arg] = (location.hash.slice(1) || "home").split("/");
  const v = VIEWS.includes(view) ? view : "home";
  VIEWS.forEach((x) => ($(`#view-${x}`).hidden = x !== v));
  $$(".nav a").forEach((a) => a.classList.toggle("on", a.dataset.view === v));
  if (!rendered[v]) { RENDER[v](); rendered[v] = true; }
  if (v === "forecast") showForecast(arg && ATTR[arg] ? arg : $("#attr-select").value);
  // deep links for demos: #scan/sample runs the sample photo, #agent/0..3 asks a suggested question
  if (v === "scan" && arg === "sample") $("#sample-btn").click();
  if (v === "agent" && AGENT[+arg] && arg !== undefined) { const x = AGENT[+arg]; ask(x.q[lang], x.a[lang]); }
  $("#main").focus({ preventScroll: true });
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", route);

/* ---------- home ---------- */
function renderHome() {
  const upcoming = FESTIVALS.filter((f) => f.date >= DEMO_TODAY).slice(0, 4);
  $("#countdown").innerHTML = upcoming.map((f, i) => {
    const days = Math.round((f.date - DEMO_TODAY) / 864e5);
    return `<li class="${i === 0 ? "next" : ""}"><div class="days">${days}<span class="small"> days</span></div>
      <div class="name">${esc(f.en)}</div><div class="bn">${esc(f.bn)}</div><div class="date">${fmtDate(f.date)}</div></li>`;
  }).join("");

  $("#alerts").innerHTML = [
    ["up", "", "<strong>Order mustard-yellow sarees by 15 Jan</strong><br><span class='muted small'>Falgun demand peaks in 6 weeks</span>", "plan"],
    ["up", "", "<strong>Plan Eid stock early</strong><br><span class='muted small'>Eid-ul-Fitr comes ~11 days earlier than last year</span>", "forecast/mint"],
    ["down", "", "<strong>Discount 10 red party gowns</strong><br><span class='muted small'>Wedding season ends in February</span>", "plan"],
    ["down", "", "<strong>Clear 12 wool shawls</strong><br><span class='muted small'>Winter demand falling from now</span>", "plan"],
  ].map(([c, i, t, href]) => `<li class="${c}"><a href="#${href}" style="text-decoration:none">${t}</a></li>`).join("");

  const rising = A.map((a) => {
    const now = a.curve(TODAY_W);
    let peak = 0, pw = TODAY_W;
    for (let w = TODAY_W; w <= TODAY_W + 6; w++) { const v = a.curve(w); if (v > peak) { peak = v; pw = w; } }
    const fest = nearestFest(pw, 3, a.key);
    return { a, ratio: peak / now, pct: (peak / now - 1) * 100, pw, fest };
  }).filter((r) => r.pct > 15).sort((x, y) => y.pct - x.pct).slice(0, 6);
  $("#rising").innerHTML = rising.map((r) => `
    <button class="rise" data-attr="${r.a.key}">
      <span class="top"><span class="sw" style="background:${r.a.swatch}"></span>${esc(r.a.en)}</span>
      <span class="muted small">${esc(r.a.bn)} · ${r.a.group}</span>
      <span class="pct">${fmtChange(r.ratio)}</span>
      ${spark(r.a)}
      <span class="why">Peaks week of ${fmtDate(weekDate(r.pw))}${r.fest ? " · " + esc(r.fest.en) : ""}</span>
    </button>`).join("");
  $$("#rising .rise").forEach((b) => b.addEventListener("click", () => (location.hash = "forecast/" + b.dataset.attr)));
}
function spark(a) {
  const pts = [];
  for (let i = 0; i <= 10; i++) pts.push([i * 16, 34 - (a.curve(TODAY_W + i) / 100) * 30]);
  return `<svg viewBox="0 0 160 36" width="100%" height="36" aria-hidden="true"><polyline fill="none" stroke="#5e1620" stroke-width="2" points="${pts.map((p) => p.join(",")).join(" ")}"/></svg>`;
}

/* ---------- calendar heatmap ---------- */
let heatGroup = "All";
function renderCalendar() {
  $$("#view-calendar .seg button").forEach((b) => b.addEventListener("click", () => {
    heatGroup = b.dataset.group;
    $$("#view-calendar .seg button").forEach((x) => x.classList.toggle("on", x === b));
    drawHeat();
  }));
  drawHeat();
}
function drawHeat() {
  const h = [];
  h.push(`<div></div>`);
  for (let w = 0; w < WEEKS; w++) {
    const d = weekDate(w);
    h.push(`<div class="mon">${d.getDate() <= 7 ? d.toLocaleDateString("en-GB", { month: "short" }) : ""}</div>`);
  }
  h.push(`<div class="lab muted">Festivals</div>`);
  for (let w = 0; w < WEEKS; w++) {
    const fs = FESTIVALS.filter((f) => weekOf(f.date) === w);
    h.push(`<div class="fest" ${fs.length ? `data-tip="${esc(fs.map((f) => f.en + " · " + fmtDate(f.date)).join(" / "))}"` : ""}>${fs.length ? "<i></i>" : ""}</div>`);
  }
  let lastGroup = "";
  A.filter((a) => heatGroup === "All" || a.group === heatGroup).forEach((a) => {
    if (a.group !== lastGroup) { h.push(`<div class="grp">${a.group}</div>`); lastGroup = a.group; }
    h.push(`<div class="lab" data-attr="${a.key}" title="Open forecast"><span class="sw" style="background:${a.swatch}"></span>${esc(a.en)}</div>`);
    for (let w = 0; w < WEEKS; w++) {
      const v = a.curve(w);
      h.push(`<div class="cell${w === TODAY_W ? " today" : ""}" style="background:${heatColor(v)}" data-tip="${esc(a.en)} · week of ${fmtDate(weekDate(w))} · demand ${Math.round(v)}/100"></div>`);
    }
  });
  $("#heat").innerHTML = h.join("");
  $$("#heat .lab[data-attr]").forEach((l) => l.addEventListener("click", () => (location.hash = "forecast/" + l.dataset.attr)));
}
function heatColor(v) {
  const t = Math.max(0, Math.min(1, v / 100));
  const a = [246, 239, 229], b = [94, 22, 32];
  return `rgb(${a.map((x, i) => Math.round(x + (b[i] - x) * t)).join(",")})`;
}
// tooltip for anything with data-tip
const tip = document.createElement("div");
tip.className = "tip"; tip.hidden = true; document.body.appendChild(tip);
document.addEventListener("mousemove", (e) => {
  const t = e.target.closest("[data-tip]");
  if (!t) { tip.hidden = true; return; }
  tip.textContent = t.dataset.tip; tip.hidden = false;
  const x = Math.min(e.clientX + 12, innerWidth - 250);
  tip.style.left = x + "px"; tip.style.top = e.clientY + 14 + "px";
});

/* ---------- forecast ---------- */
let chart;
function renderForecast() {
  const sel = $("#attr-select");
  sel.innerHTML = ["Colour", "Fabric", "Print", "Cut"].map((g) =>
    `<optgroup label="${g}">${A.filter((a) => a.group === g).map((a) => `<option value="${a.key}">${esc(a.en)} · ${esc(a.bn)}</option>`).join("")}</optgroup>`).join("");
  sel.value = "mint";
  sel.addEventListener("change", () => (location.hash = "forecast/" + sel.value));
}
const festLines = {
  id: "festLines",
  afterDraw(c) {
    const { ctx, chartArea: ar, scales: { x } } = c;
    ctx.save();
    let lastLabel = -1e9;
    FESTIVALS.forEach((f) => {
      const px = x.getPixelForValue((f.date - YEAR_START) / (7 * 864e5));
      ctx.strokeStyle = "rgba(184,135,47,.85)"; ctx.setLineDash([4, 3]); ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(px, ar.top); ctx.lineTo(px, ar.bottom); ctx.stroke();
      if (px - lastLabel < 16) return;
      lastLabel = px;
      ctx.save(); ctx.translate(px + 3, ar.top + 4); ctx.rotate(Math.PI / 2);
      ctx.fillStyle = "#3a1016"; ctx.font = "600 11px Arial, 'Noto Sans Bengali', sans-serif"; ctx.fillText(f.en.replace(" (approx.)", "").replace(" (Oct, approx.)", ""), 0, 0); ctx.restore();
    });
    const tx = x.getPixelForValue(TODAY_W);
    ctx.setLineDash([]); ctx.strokeStyle = "#3a1016"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(tx, ar.top); ctx.lineTo(tx, ar.bottom); ctx.stroke();
    ctx.restore();
  },
};
function showForecast(key) {
  const a = ATTR[key]; if (!a) return;
  $("#attr-select").value = key;
  const labels = [...Array(WEEKS).keys()];
  const fc = labels.map((w) => a.curve(w));
  const ly = labels.map((w) => lastYear(a, w));
  const data = {
    labels,
    datasets: [
      { label: "2027 forecast", data: fc, borderColor: "#5e1620", borderWidth: 3, pointRadius: 0, tension: .35 },
      { label: "Last year (2026)", data: ly, borderColor: "#c2a98c", borderDash: [6, 4], borderWidth: 2, pointRadius: 0, tension: .35 },
    ],
  };
  const opts = {
    responsive: true, maintainAspectRatio: false, animation: { duration: 400 },
    interaction: { mode: "index", intersect: false },
    plugins: {
      legend: { labels: { filter: (i) => !["Upper", "Lower"].includes(i.text), font: { family: "Arial", weight: "600" }, color: "#3a1016" } },
      tooltip: { filter: (i) => !["Upper", "Lower"].includes(i.dataset.label), callbacks: { title: (i) => "Week of " + fmtDate(weekDate(i[0].parsed.x)), label: (i) => `${i.dataset.label}: ${Math.round(i.parsed.y)}/100` } },
    },
    scales: {
      x: { type: "linear", min: 0, max: WEEKS - 1, grid: { display: false }, afterBuildTicks: (ax) => { ax.ticks = [...Array(12).keys()].map((m) => ({ value: (new Date(2027, m, 1) - YEAR_START) / (7 * 864e5) })); }, ticks: { autoSkip: false, maxRotation: 0, callback: (v, i) => (innerWidth < 600 && i % 2 ? "" : new Date(YEAR_START.getTime() + v * 7 * 864e5 + 864e5).toLocaleDateString("en-GB", { month: "short" })) } },
      y: { min: 0, max: 100, title: { display: true, text: "Demand index" }, grid: { color: "#efe6da" } },
    },
  };
  if (typeof Chart !== "undefined") { Chart.defaults.font.family = "Arial, 'Noto Sans Bengali', sans-serif"; Chart.defaults.color = "#7a5a5e"; }
  if (typeof Chart === "undefined") {
    $(".chart-box").innerHTML = `<p class="muted">Chart library could not load (offline?).</p>`;
  } else if (chart) { chart.data = data; chart.update(); }
  else chart = new Chart($("#fc-chart"), { type: "line", data: data, options: opts, plugins: [festLines] });

  let pw = 0; fc.forEach((v, w) => { if (w >= TODAY_W && v > fc[pw]) pw = w; });
  if (fc[TODAY_W] >= fc[pw]) pw = TODAY_W;
  let lpw = 0; ly.forEach((v, w) => { if (v > ly[lpw]) lpw = w; });
  const lunar = ["mint", "silk", "jamdani", "floral", "full"].includes(key);
  const now = fc[TODAY_W], peak = fc[pw];
  const change = Math.round((peak / now - 1) * 100), ratio = peak / now;
  const in6 = fc[TODAY_W + 6], dir = in6 >= now ? "rising" : "falling";
  const fest = nearestFest(pw, 3, key);
  $("#fc-insight").innerHTML = `
    <h2><span class="sw" style="background:${a.swatch};display:inline-block;vertical-align:-2px"></span> ${esc(a.en)} <span class="muted small">${esc(a.bn)}</span></h2>
    <div class="big">${change > 0 ? fmtChange(ratio) : "Peak is now"}</div>
    <div class="muted small">${change > 0 ? "from today to its next peak, week of " + fmtDate(weekDate(pw)) : "demand is " + dir + " over the next 6 weeks"}</div>
    <ul>
      ${fest ? `<li>Driven by <strong>${esc(fest.en)}</strong> (${fmtDate(fest.date)}).</li>` : ""}
      <li>Next 6 weeks: <strong>${dir}</strong> (from ${Math.round(now)} to ${Math.round(in6)}).</li>
      ${lunar ? `<li>Last year this peaked around ${fmtDate(weekDate(lpw))}. Eid comes earlier in 2027, so stock should arrive earlier too.</li>` : ""}
    </ul>
    <p class="note">Model inputs (in the full build): festival calendar, weather forecast, Google Trends, dated reviews, your own sales.</p>`;
}

/* ---------- catalogue ---------- */
function garmentSVG(p, uid) {
  const fill = p.pattern === "none" ? p.color : `url(#pat${uid})`;
  const acc = p.accent || "#ffffff";
  const pat = {
    dots: `<pattern id="pat${uid}" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="${p.color}"/><circle cx="5" cy="5" r="1.8" fill="${acc}" opacity=".75"/></pattern>`,
    stripes: `<pattern id="pat${uid}" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="${p.color}"/><rect width="2" height="8" fill="${p.accent || "rgba(255,255,255,.5)"}" opacity=".6"/></pattern>`,
    floral: `<pattern id="pat${uid}" width="18" height="18" patternUnits="userSpaceOnUse"><rect width="18" height="18" fill="${p.color}"/><g fill="${acc}" opacity=".9"><circle cx="9" cy="6" r="2"/><circle cx="6" cy="9" r="2"/><circle cx="12" cy="9" r="2"/><circle cx="9" cy="12" r="2"/></g><circle cx="9" cy="9" r="1.6" fill="#E8A317"/></pattern>`,
    none: "",
  }[p.pattern];
  const stroke = `stroke="rgba(0,0,0,.18)" stroke-width="1.2" stroke-linejoin="round"`;
  let body = "";
  if (p.type === "saree") {
    body = `<rect x="18" y="12" width="84" height="116" rx="5" fill="${fill}" ${stroke}/>
      <rect x="18" y="112" width="84" height="16" fill="${p.accent || "#5B1A3A"}" opacity=".85"/>
      <rect x="86" y="12" width="16" height="116" fill="${p.accent || "#5B1A3A"}" opacity=".85"/>
      <path d="M34 12 V112 M48 12 V112 M62 12 V112" stroke="rgba(0,0,0,.12)" stroke-width="1"/>`;
  } else if (p.type === "shawl") {
    body = `<path d="M14 14 H106 V112 H14 Z" fill="${fill}" ${stroke}/>
      <path d="M20 112 v14 M30 112 v14 M40 112 v14 M50 112 v14 M60 112 v14 M70 112 v14 M80 112 v14 M90 112 v14 M100 112 v14" stroke="${p.color}" stroke-width="2"/>
      <path d="M14 30 H106 M14 96 H106" stroke="rgba(255,255,255,.35)" stroke-width="3"/>`;
  } else {
    const len = p.type === "shirt" ? 104 : 128;
    const shortSl = /Short/.test(p.cut);
    const sl = shortSl ? "L104 30 L110 50 L96 54 L90 40" : "L104 30 L114 82 L100 86 L90 44";
    const sr = shortSl ? "L30 40 L24 54 L10 50 L16 30" : "L30 44 L20 86 L6 82 L16 30";
    body = `<path d="M44 12 L60 22 L76 12 L90 18 ${sl} L90 ${len} L30 ${len} ${sr} L30 18 Z" fill="${fill}" ${stroke}/>
      <path d="M44 12 L60 30 L76 12" fill="none" stroke="rgba(0,0,0,.2)" stroke-width="1.4"/>
      ${p.type === "panjabi" || p.type === "shirt" ? `<path d="M60 30 V${p.type === "shirt" ? 100 : 70}" stroke="rgba(0,0,0,.2)" stroke-width="1.4"/><circle cx="60" cy="40" r="1.6" fill="rgba(0,0,0,.3)"/><circle cx="60" cy="52" r="1.6" fill="rgba(0,0,0,.3)"/>` : ""}`;
  }
  return `<svg viewBox="0 0 120 140" role="img" aria-label="Illustration of ${esc(p.en)}"><defs>${pat}</defs>${body}</svg>`;
}
function renderCatalogue() {
  $("#products").innerHTML = PRODUCTS.map((p) => {
    const a = ATTR[p.attr];
    const now = a.curve(TODAY_W), in6 = a.curve(TODAY_W + 6);
    const up = in6 >= now;
    return `<article class="card product">
      <div class="pic${p.img ? " photo" : ""}">${p.img ? `<img src="${p.img}" alt="${esc(p.en)}" width="700" height="900" loading="lazy" />` : garmentSVG(p, p.id)}</div>
      <div class="body">
        <div class="title">${esc(p.en)}</div><div class="bn">${esc(p.bn)}</div>
        <div class="tags">
          <span class="tag"><span class="sw" style="background:${p.color}"></span>${esc(p.colorName)}</span>
          <span class="tag">${esc(p.print)}</span><span class="tag">${esc(p.fabric)}</span><span class="tag">${esc(p.cut)}</span>
        </div>
        <div class="signal"><span>${p.stock} in stock · ${taka(p.price)}</span><span class="trend ${up ? "up" : "down"}">${fmtChange(in6 / now)} in 6 wks</span></div>
      </div></article>`;
  }).join("");
}

/* ---------- scan ---------- */
const NAMED = [
  ["Mustard yellow", "#E2A400", "mustard"], ["Yellow", "#F2D024", "mustard"], ["Orange", "#E8782A", "mustard"],
  ["Red", "#C8102E", "redwhite"], ["Maroon", "#6E1E3A", "maroon"], ["Pink", "#E88FA8", "floral"],
  ["Mint green", "#8FD3B6", "mint"], ["Green", "#2E7D4F", "redgreen"], ["Navy", "#22335C", "linen"],
  ["Blue", "#3B6FB6", "jamdani"], ["Purple", "#6B4C9A", "silk"], ["Beige", "#D9CBB0", "cotton"],
  ["Grey", "#7D7D7D", "wool"], ["Black", "#1E1E1E", "blackwhite"], ["White", "#F4F4F4", "blackwhite"],
];
const hex2rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const rgb2hex = (r) => "#" + r.map((x) => Math.round(x).toString(16).padStart(2, "0")).join("");
function dominantColour(img) {
  const c = document.createElement("canvas"), n = 48;
  c.width = n; c.height = n;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, n, n);
  const px = ctx.getImageData(0, 0, n, n).data, bins = {};
  for (let i = 0; i < px.length; i += 4) {
    const [r, g, b, al] = [px[i], px[i + 1], px[i + 2], px[i + 3]];
    if (al < 128) continue;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    if (mx > 238 && mx - mn < 14) continue; // skip white-ish background
    const k = [r >> 5, g >> 5, b >> 5].join();
    (bins[k] ||= { n: 0, s: [0, 0, 0] }); bins[k].n++; bins[k].s[0] += r; bins[k].s[1] += g; bins[k].s[2] += b;
  }
  const top = Object.values(bins).sort((x, y) => y.n - x.n)[0];
  const rgb = top ? top.s.map((v) => v / top.n) : [244, 244, 244];
  let best = NAMED[0], bd = Infinity;
  NAMED.forEach((nm) => { const t = hex2rgb(nm[1]); const d = t.reduce((s, v, i) => s + (v - rgb[i]) ** 2, 0); if (d < bd) { bd = d; best = nm; } });
  const total = Object.values(bins).reduce((s, b) => s + b.n, 0) || 1;
  return { hex: rgb2hex(rgb), name: best[0], attr: best[2], share: top ? top.n / total : 0 };
}
function renderScan() {
  const file = $("#file"), drop = $("#drop");
  file.addEventListener("change", () => file.files[0] && loadFile(file.files[0]));
  ["dragover", "dragenter"].forEach((e) => drop.addEventListener(e, (ev) => { ev.preventDefault(); drop.classList.add("over"); }));
  ["dragleave", "drop"].forEach((e) => drop.addEventListener(e, () => drop.classList.remove("over")));
  drop.addEventListener("drop", (ev) => { ev.preventDefault(); const f = ev.dataTransfer.files[0]; if (f && f.type.startsWith("image/")) loadFile(f); });
  $("#sample-btn").addEventListener("click", () => {
    const svg = garmentSVG({ ...PRODUCTS[0], print: "Block print" }, "s").replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" width="360" height="420" ');
    showImage("data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg), true);
  });
}
function loadFile(f) { const r = new FileReader(); r.onload = () => showImage(r.result, false); r.readAsDataURL(f); }
function showImage(src, isSample) {
  const img = $("#preview");
  img.onload = () => {
    img.hidden = false; $("#drop-text").hidden = true;
    const line = document.createElement("div"); line.className = "scan-line"; $("#drop").appendChild(line);
    $("#scan-result").innerHTML = `<h2>Detected tags</h2><p class="muted"><span class="typing"><i></i><i></i><i></i></span> Analysing photo…</p>`;
    setTimeout(() => { line.remove(); showTags(dominantColour(img), isSample); }, 1500);
  };
  img.src = src;
}
function showTags(col, isSample) {
  const s = isSample ? PRODUCTS[0] : null;
  const a = ATTR[col.attr];
  const now = a.curve(TODAY_W), in6 = a.curve(TODAY_W + 6), pct = Math.round((in6 / now - 1) * 100);
  const row = (k, v, c, sim) => `<dt>${k}</dt><dd>${v} <span class="conf">${sim ? "simulated" : c}</span></dd>`;
  $("#scan-result").innerHTML = `
    <h2>Detected tags</h2>
    <dl class="kv">
      ${row("Colour", `<span class="sw" style="background:${col.hex}"></span>${col.name} <code class="small">${col.hex}</code>`, "measured from photo", false)}
      ${row("Garment", s ? "Saree" : "Kurti / tunic", "", true)}
      ${row("Print", s ? "Block print" : "Floral", "", true)}
      ${row("Fabric", s ? "Cotton" : "Cotton blend", "", true)}
      ${row("Cut", s ? "6-yard drape" : "Full sleeve, straight", "", true)}
    </dl>
    <div class="verdict"><strong>${esc(col.name)}:</strong> demand ${pct >= 0 ? "rising" : "falling"} (${fmtChange(in6 / now)}) over the next 6 weeks.
      ${pct >= 20 ? "Stock more before the peak." : pct < 0 ? "Consider a discount soon." : "Keep normal stock."}
      <a class="link" href="#forecast/${a.key}">See forecast</a></div>
    <p class="note">In this prototype the colour is measured from your photo in the browser; garment, print, fabric and cut are simulated. The full build uses our fine-tuned vision model for all tags.</p>`;
}

/* ---------- agent ---------- */
let lang = "bn";
function renderAgent() {
  $$("#view-agent .seg button").forEach((b) => b.addEventListener("click", () => {
    lang = b.dataset.lang; $$("#view-agent .seg button").forEach((x) => x.classList.toggle("on", x === b)); drawChips();
  }));
  addMsg("bot", lang === "bn" ? "আসসালামু আলাইকুম, ইউজার! আমি আপনার দোকানের ট্রেন্ড ও স্টক দেখে পরামর্শ দিই। নিচের যেকোনো প্রশ্ন বেছে নিন।" : "Hi User! I read your trends and stock and give advice. Pick a question below.");
  drawChips();
  $("#composer").addEventListener("submit", (e) => {
    e.preventDefault(); const q = $("#ask").value.trim(); if (!q) return; $("#ask").value = "";
    const hit = AGENT.find((x) => [x.q.bn, x.q.en].some((t) => t.toLowerCase() === q.toLowerCase()));
    ask(q, hit ? hit.a[lang] : (lang === "bn"
      ? "এই প্রোটোটাইপে আমি নিচের প্রস্তাবিত প্রশ্নগুলোর উত্তর দিতে পারি। পূর্ণ সংস্করণে (১১–২০ ডিসেম্বর তৈরি হবে) আপনার দোকান নিয়ে যেকোনো প্রশ্নের উত্তর দেব।"
      : "In this prototype I answer the suggested questions below. The full agent (built 11–20 Dec) will answer anything about your shop."), !hit);
  });
}
function drawChips() {
  $("#chips").innerHTML = AGENT.map((x, i) => `<button class="chip" data-i="${i}">${esc(x.q[lang])}</button>`).join("");
  $$("#chips .chip").forEach((c) => c.addEventListener("click", () => { const x = AGENT[+c.dataset.i]; ask(x.q[lang], x.a[lang]); }));
}
function addMsg(who, text, tools) {
  const m = document.createElement("div"); m.className = "msg " + who;
  m.innerHTML = (tools ? `<span class="tools">${esc(tools)}</span>` : "") + esc(text);
  $("#msgs").appendChild(m); $("#msgs").scrollTop = $("#msgs").scrollHeight; return m;
}
function ask(q, answer, fallback) {
  addMsg("me", q);
  const t = addMsg("bot", ""); t.innerHTML = `<span class="typing"><i></i><i></i><i></i></span>`;
  setTimeout(() => {
    t.remove();
    addMsg("bot", answer, fallback ? null : "used: get_forecast · read_catalogue · stock_plan");
  }, 900);
}

/* ---------- plan ---------- */
const COST = 0.65, SELL_THROUGH = 0.85;
function renderPlan() {
  const fest = (id) => FESTIVALS.find((f) => f.id === id);
  const mid = (r) => (r.lo + r.hi) / 2;
  const buyQty = PLAN.reduce((s, r) => s + r.qty, 0);
  const budget = PLAN.reduce((s, r) => s + r.qty * mid(r) * COST, 0);
  const revenue = PLAN.reduce((s, r) => s + r.qty * mid(r) * SELL_THROUGH, 0);
  const freed = CLEARANCE.reduce((s, r) => s + r.stock * r.price * (1 - r.off / 100), 0);
  $("#plan-stats").innerHTML = [
    [buyQty, "pieces to buy"], [taka(budget), "estimated buying budget"],
    [taka(revenue), "expected sales (85% sell-through)"], [taka(freed), "cash freed by clearance"],
  ].map(([v, k]) => `<div class="stat"><div class="v">${v}</div><div class="k">${k}</div></div>`).join("");
  $("#plan-table").innerHTML = `<thead><tr><th>Item</th><th>For</th><th>Qty</th><th>Price band</th><th>Order by</th><th>Confidence</th></tr></thead><tbody>` +
    PLAN.map((r) => `<tr><td>${esc(r.item)}<span class="bn">${esc(r.bn)}</span></td><td>${esc(fest(r.fest).en)}<span class="bn">${fmtDate(fest(r.fest).date)}</span></td>
      <td><strong>${r.qty}</strong></td><td style="white-space:nowrap">${taka(r.lo)}–${taka(r.hi).slice(1)}</td><td>${r.orderBy}</td><td><span class="pill ${r.conf.toLowerCase()}">${r.conf}</span></td></tr>`).join("") + "</tbody>";
  $("#clear-table").innerHTML = `<thead><tr><th>Item</th><th>In stock</th><th>Discount</th><th>New price</th><th>Why</th></tr></thead><tbody>` +
    CLEARANCE.map((r) => `<tr><td>${esc(r.item)}<span class="bn">${esc(r.bn)}</span></td><td>${r.stock}</td><td><strong>${r.off}%</strong></td>
      <td>${taka(r.price * (1 - r.off / 100))} <span class="muted small"><s>${taka(r.price)}</s></span></td><td>${esc(r.why)}<span class="bn">${esc(r.whyBn)}</span></td></tr>`).join("") + "</tbody>";
  $("#csv").addEventListener("click", () => {
    const rows = [["Item", "For", "Festival date", "Qty", "Price low", "Price high", "Order by", "Confidence"],
      ...PLAN.map((r) => [r.item, fest(r.fest).en, fmtDate(fest(r.fest).date), r.qty, r.lo, r.hi, r.orderBy, r.conf])];
    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv" }));
    a.download = "nokshaiq-stock-plan-sample.csv"; a.click(); URL.revokeObjectURL(a.href);
  });
}

/* ---------- impact ---------- */
function renderImpact() {
  const sum = (k) => IMPACT.reduce((t, r) => t + r[k], 0);
  const bought = sum("bought"), lb = sum("leftBefore"), la = sum("leftAfter");
  const stBefore = Math.round((1 - lb / bought) * 100), stAfter = Math.round((1 - la / bought) * 100);
  const avoided = lb - la;
  const freed = avoided * IMPACT_PRICE, saved = freed * CLEARANCE_LOSS;
  $("#imp-stats").innerHTML = [
    [`${stBefore}% to ${stAfter}%`, "sell-through, before vs with NokshaIQ"],
    [avoided, "fewer unsold pieces across 4 festivals"],
    [taka(saved), "saved on forced clearance discounts"],
    [taka(freed), "cash no longer stuck in unsold stock"],
  ].map(([v, k]) => `<div class="stat"><div class="v">${v}</div><div class="k">${k}</div></div>`).join("");

  $("#imp-sdg").innerHTML = `
    <h2>SDG progress</h2>
    <div class="sdg"><span class="sdg-k">SDG 8.3</span><p><strong>Main target.</strong> ${taka(saved)} more income kept by one small seller this year, and ${taka(freed)} of cash freed to grow the business, instead of being lost to clearance sales.</p></div>
    <div class="sdg"><span class="sdg-k sdg-also">Also 12.5</span><p>${avoided} fewer unsold garments, so less textile waste from leftover festival stock.</p></div>
    <p class="note">How we will measure it in the pilot: stock bought and sold per festival, from the seller's own sales data, compared with the same festival the year before.</p>`;

  $("#imp-table").innerHTML = `<thead><tr><th>Festival</th><th>Bought</th><th>Leftover before</th><th>Leftover with NokshaIQ</th><th>Sell-through</th><th>Saved</th></tr></thead><tbody>` +
    IMPACT.map((r) => {
      const b = Math.round((1 - r.leftBefore / r.bought) * 100), a = Math.round((1 - r.leftAfter / r.bought) * 100);
      return `<tr><td>${esc(r.fest)}<span class="bn">${esc(r.bn)}</span></td><td>${r.bought}</td><td>${r.leftBefore}</td><td><strong>${r.leftAfter}</strong></td>
        <td style="white-space:nowrap">${b}% to <strong>${a}%</strong></td><td>${taka((r.leftBefore - r.leftAfter) * IMPACT_PRICE * CLEARANCE_LOSS)}</td></tr>`;
    }).join("") + `</tbody>`;

  if (typeof Chart === "undefined") { $(".imp-chart").innerHTML = `<p class="muted">Chart library could not load (offline?).</p>`; return; }
  new Chart($("#imp-chart"), {
    type: "bar",
    data: {
      labels: IMPACT.map((r) => r.fest),
      datasets: [
        { label: "Before (guessing)", data: IMPACT.map((r) => r.leftBefore), backgroundColor: "#e3d3c3", borderColor: "#5e1620", borderWidth: 1.5, borderRadius: 2 },
        { label: "With NokshaIQ", data: IMPACT.map((r) => r.leftAfter), backgroundColor: "#5e1620", borderColor: "#5e1620", borderWidth: 1.5, borderRadius: 2 },
      ],
    },
    options: {
      responsive: true, maintainAspectRatio: false, animation: { duration: 400 },
      plugins: { legend: { labels: { color: "#3a1016", font: { family: "Arial", weight: "600" } } },
        tooltip: { callbacks: { label: (i) => `${i.dataset.label}: ${i.parsed.y} pieces left` } } },
      scales: { x: { grid: { display: false } }, y: { beginAtZero: true, title: { display: true, text: "Unsold pieces" }, grid: { color: "#efe6da" } } },
    },
  });
}

const RENDER = { impact: renderImpact, home: renderHome, calendar: renderCalendar, forecast: renderForecast, catalogue: renderCatalogue, scan: renderScan, agent: renderAgent, plan: renderPlan };
// forecast view needs its select ready even if opened directly
route();
