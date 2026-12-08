/* VyaparVoice — app prototype logic (screens, voice flow, stock rules) */
{
const {T, BASE, SAMPLES} = VV;
const KEY = "vv-demo-v2";
let seed = 7;
const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;

function fresh() {
  seed = 7;
  return {
    items: BASE.map(b => ({id:b[0], name:b[1], al:b[2].split(","), unit:b[3], buy:b[4], sell:b[5], stock:b[6], avg:b[7], dead:b[8], col:b[9], lead:3,
      hist: Array.from({length:14}, () => b[7] ? Math.max(0, Math.round(b[7] * (0.6 + rnd() * 0.8))) : 0)})),
    log: [{t:"08:12",pid:"p7",q:-2,txt:"do cheeni biki"},{t:"08:40",pid:"p13",q:-4,txt:"4 Lays sold"},{t:"09:05",pid:"p2",q:24,txt:"24 Maggi received"}],
    todaySales: 1340, todayItems: 41, voice: 3
  };
}
let S; try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
if (!S || !S.items) S = fresh();

let L = "en", tab = "home", filt = "all", q = "", cart = {}, pend = null, timer = null, lastUndo = null;
const $ = id => document.getElementById(id);
const t = k => T[L][k] || k;
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const P = id => S.items.find(i => i.id === id);
const inr = n => "₹" + Math.round(n).toLocaleString("en-IN");
const ini = n => n.split(/\s+/).filter(w => /^[A-Za-z]/.test(w)).slice(0, 2).map(w => w[0]).join("").toUpperCase();
const tile = p => `<span class="tile" style="background:${p.col}">${esc(ini(p.name))}</span>`;

/* ---- stock rules (same formulas as the project brief) ---- */
const avgD = p => p.hist.reduce((a, b) => a + b, 0) / 14;                     // average daily sales, last 14 days
const daysLeft = p => { const a = avgD(p); return a ? p.stock / a : Infinity; };   // days of stock left
const status = p => p.dead >= 30 ? "dead" : p.stock <= 0 ? "out" : daysLeft(p) <= p.lead + 1 ? "low" : "ok";
const sugg = p => Math.max(0, Math.ceil(avgD(p) * 7 - p.stock));              // suggested order for 7 days
const now = () => { const d = new Date(); return String(d.getHours()).padStart(2,"0") + ":" + String(d.getMinutes()).padStart(2,"0"); };

const ICON = {home:'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',stock:'<path d="M3 7h18v13H3zM3 7l2-4h14l2 4M9 12h6"/>',alerts:'<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>',report:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',bill:'<path d="M6 2h12v20l-3-2-3 2-3-2-3 2zM9 7h6M9 11h6M9 15h4"/>'};
const svg = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON[k]}</svg>`;
const MIC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>';

function tabsBar() {
  const al = S.items.filter(p => ["low","out"].includes(status(p))).length;
  $("tabs").innerHTML = ["home","stock","alerts","report","bill"].map(k =>
    `<button data-tab="${k}" class="${tab===k?"on":""}">${svg(k)}${t(k)}${k==="alerts"&&al?`<span class="dot">${al}</span>`:""}</button>`).join("");
}
function render() {
  tabsBar();
  $("today").textContent = new Date().toLocaleDateString(L==="hi"?"hi-IN":"en-IN", {weekday:"long", day:"numeric", month:"short"});
  $("toastU").textContent = t("undo");
  $("main").innerHTML = V[tab]();
  $("main").scrollTop = 0;
  save();
}

const V = {
  home() {
    const al = S.items.filter(p => ["low","out"].includes(status(p)));
    return `<div class="mic-zone"><button class="mic" id="mic" aria-label="Speak">${MIC}</button>
      <div class="wave" id="wave"><i></i><i></i><i></i><i></i><i></i></div>
      <div class="heard" id="heard">${t("tap")}</div><div class="hint">“5 Parle-G aaye” · “two Maggi sold”</div>
      <form class="type" id="typeF"><input id="cmd" placeholder="${t("orType")}" autocomplete="off" aria-label="${t("orType")}"><button>${t("go")}</button></form></div>
    <div class="chips">${SAMPLES.map(s => `<button data-say="${esc(s)}">${esc(s)}</button>`).join("")}</div>
    <div class="kpis"><div class="kpi"><b>${inr(S.todaySales)}</b><span>${t("sales")}</span></div><div class="kpi"><b>${S.todayItems}</b><span>${t("items")}</span></div><div class="kpi"><b>${S.voice}</b><span>${t("entries")}</span></div></div>
    ${al.length ? `<button class="alertcard" data-tab="alerts"><span class="n">${al.length}</span><span class="grow"><b>${t("finishing")}</b><span>${t("tapsee")}</span></span><span class="chev">›</span></button>` : ""}
    <h2>${t("recent")}</h2><div class="box">${S.log.length ? S.log.slice().reverse().slice(0, 6).map(e => { const p = P(e.pid);
      return `<div class="row">${tile(p)}<div class="grow"><b>${esc(p.name)}</b><span>${e.t} · “${esc(e.txt)}”</span></div><div class="qty ${e.q<0?"out":"ok"}">${e.q>0?"+":""}${e.q}</div></div>`; }).join("") : `<div class="empty">—</div>`}</div>`;
  },
  stock() {
    const list = S.items.filter(p => (filt==="all" || status(p)===filt) && p.name.toLowerCase().includes(q.toLowerCase()));
    return `<h2>${t("stock")}</h2><input class="search" id="q" placeholder="${t("search")}" value="${esc(q)}" aria-label="${t("search")}">
    <div class="filters">${["all","low","out","dead"].map(f => `<button data-f="${f}" class="${filt===f?"on":""}">${t(f)} ${f==="all"?S.items.length:S.items.filter(p=>status(p)===f).length}</button>`).join("")}</div>
    <div class="box">${list.length ? list.map(p => { const s = status(p), d = daysLeft(p);
      return `<button class="rowbtn" data-item="${p.id}"><div class="row">${tile(p)}<div class="grow"><b>${esc(p.name)}</b><span>${inr(p.sell)} / ${p.unit}</span></div><div class="qty ${s==="ok"?"ok":s==="dead"?"low":s}">${p.stock} ${t("left")}<small>${s==="dead"?`${t("noSale")} ${p.dead} ${t("days")}`:s==="out"?t("out"):isFinite(d)?`${d.toFixed(1)} ${t("daysLeft")}`:""}</small></div></div></button>`; }).join("") : `<div class="empty">—</div>`}</div>`;
  },
  alerts() {
    const re = S.items.filter(p => ["low","out"].includes(status(p))), dd = S.items.filter(p => status(p)==="dead"), blk = dd.reduce((a, p) => a + p.stock * p.buy, 0);
    return `<h2>${t("reorder")}</h2><div class="box">${re.length ? re.map(p => `<div class="row">${tile(p)}<div class="grow"><b>${esc(p.name)}</b><span>${p.stock} ${t("left")} · ${p.stock?daysLeft(p).toFixed(1)+" "+t("daysLeft"):t("out")}</span></div><div class="qty">${t("suggest")} ${sugg(p)}<small>${inr(sugg(p)*p.buy)}</small></div></div>`).join("") + `<button class="cta alt" id="share">${t("share")}</button>` : `<div class="empty">${t("allGood")}</div>`}</div>
    <h2>${t("dead")}</h2><div class="box"><h3>${t("blocked")}</h3><div class="big out">${inr(blk)}</div><div class="grow"><span>${t("deadTip")}</span></div>
    ${dd.map(p => `<div class="row">${tile(p)}<div class="grow"><b>${esc(p.name)}</b><span>${t("noSale")} ${p.dead} ${t("days")}</span></div><div class="qty">${p.stock} × ${inr(p.buy)}<small>${inr(p.stock*p.buy)}</small></div></div>`).join("")}</div>`;
  },
  report() {
    const dayRev = Array.from({length:7}, (_, i) => S.items.reduce((a, p) => a + p.hist[7+i] * p.sell, 0));
    dayRev[6] = Math.max(dayRev[6], S.todaySales);
    const wk = dayRev.reduce((a, b) => a + b, 0),
      pr = S.items.reduce((a, p) => a + p.hist.slice(7).reduce((x, y) => x + y, 0) * (p.sell - p.buy), 0),
      val = S.items.reduce((a, p) => a + p.stock * p.buy, 0), mx = Math.max(...dayRev);
    const top = S.items.map(p => ({p, n: p.hist.slice(7).reduce((a, b) => a + b, 0)})).sort((a, b) => b.n - a.n).slice(0, 5), tm = top[0].n || 1;
    const dn = Array.from({length:7}, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return d.toLocaleDateString(L==="hi"?"hi-IN":"en-IN", {weekday:"short"}); });
    return `<h2>${t("week")}</h2><div class="kpis"><div class="kpi"><b>${inr(wk)}</b><span>${t("wsales")}</span></div><div class="kpi"><b>${inr(pr)}</b><span>${t("profit")}</span></div><div class="kpi"><b>${inr(val)}</b><span>${t("value")}</span></div></div>
    <div class="box"><h3>${t("daily")}</h3><div class="bars">${dayRev.map((v, i) => `<div class="bar ${i===6?"today":""}"><div><span>${(v/1000).toFixed(1)}k</span><i style="height:${Math.round(v/mx*110)}px"></i></div></div>`).join("")}</div><div class="days">${dn.map(d => `<span>${d}</span>`).join("")}</div></div>
    <div class="box"><h3>${t("top")}</h3>${top.map(o => `<div class="row">${tile(o.p)}<div class="grow"><b>${esc(o.p.name)}</b><div class="hb"><i style="width:${o.n/tm*100}%"></i></div></div><div class="qty">${o.n}</div></div>`).join("")}</div>
    <button class="reset" id="reset">${t("reset")}</button>`;
  },
  bill() {
    const ids = Object.keys(cart), tot = ids.reduce((a, id) => a + cart[id] * P(id).sell, 0);
    return `<h2>${t("newBill")}</h2><div class="grid">${S.items.slice(0, 12).map(p => `<button class="pick" data-add="${p.id}" ${p.stock-(cart[p.id]||0)<=0?"disabled":""}>${tile(p)}${esc(p.name.replace(/ \d.*$/, ""))}<b>${inr(p.sell)}</b></button>`).join("")}</div>
    <div class="box" style="margin-top:12px">${ids.length ? ids.map(id => { const p = P(id);
      return `<div class="row"><div class="grow"><b>${esc(p.name)}</b><span>${inr(p.sell)} × ${cart[id]}</span></div><div class="step"><button data-dec="${id}" aria-label="Less">−</button><b>${cart[id]}</b><button data-add="${id}" aria-label="More">+</button></div></div>`; }).join("")
      + `<div class="row"><div class="grow"><b>${t("total")}</b></div><div class="big">${inr(tot)}</div></div><button class="cta" id="saveBill">${t("saveBill")}</button>` : `<div class="empty">${t("cart")}</div>`}</div>`;
  }
};

/* ---- voice flow ---- */
function setLive(on) { $("mic")?.classList.toggle("live", on); $("wave")?.classList.toggle("on", on); }
function speak(txt) {
  const h = $("heard"); if (!h) return;
  setLive(true); h.textContent = ""; let i = 0; clearInterval(timer);
  timer = setInterval(() => { h.textContent = txt.slice(0, ++i); if (i >= txt.length) { clearInterval(timer); setTimeout(() => { setLive(false); handle(txt); }, 350); } }, 45);
}
function listen() {
  const R = window.SpeechRecognition || window.webkitSpeechRecognition;
  const sample = () => speak(SAMPLES[(S.voice + S.log.length) % SAMPLES.length]);
  if (!R) { setLive(true); $("heard").textContent = t("listen"); setTimeout(sample, 900); return; }
  let got = false, blocked = false;
  try {
    const r = new R(); r.lang = L === "hi" ? "hi-IN" : "en-IN"; r.interimResults = true;
    setLive(true); $("heard").textContent = t("listen");
    r.onresult = e => { const res = e.results[e.results.length - 1]; $("heard").textContent = res[0].transcript; if (res.isFinal) { got = true; setLive(false); handle(res[0].transcript); } };
    r.onerror = e => { if (["not-allowed","service-not-allowed","audio-capture","network"].includes(e.error)) { blocked = true; sample(); } };
    r.onend = () => { if (!got && !blocked) { setLive(false); $("heard").textContent = t("retry"); } };
    r.start();
  } catch (e) { sample(); }
}
function handle(txt) {
  const r = VV.parse(txt, S.items);
  if (!r.hits.length) { sheet(`<h3>${t("heard")}</h3><div class="said">“${esc(txt)}”</div><div class="conf"><div class="grow">${t("notGot")}</div></div><div class="acts one"><button class="no" data-close>${t("close")}</button></div>`); return; }
  if (r.ask && !r.act) { const p = r.hits[0]; sheet(`<h3>${t("heard")}</h3><div class="said">“${esc(txt)}”</div><div class="conf">${tile(p)}<div class="grow"><b>${esc(p.name)}</b><span>${t("ask")}</span></div><div class="delta">${p.stock}</div></div><div class="acts one"><button class="no" data-close>${t("close")}</button></div>`); return; }
  pend = {txt, p: r.hits[0], qty: r.qty, act: r.act || "sold", alts: r.exact ? [] : r.hits};
  confirmSheet();
}
function confirmSheet() {
  const {p, qty, act, txt, alts} = pend, d = act === "sold" ? -qty : qty, nw = p.stock + d;
  sheet(`<h3>${t("heard")}</h3><div class="said">“${esc(txt)}”</div>
  ${alts.length > 1 ? `<h3>${t("which")}</h3><div class="sel">${alts.map(a => `<button data-alt="${a.id}" class="${a.id===p.id?"on":""}">${esc(a.name)}</button>`).join("")}</div>` : ""}
  <div class="conf">${tile(p)}<div class="grow"><b>${esc(p.name)}</b><span>${t("now")}: ${p.stock} → <b class="${nw<0?"out":""}" style="display:inline">${Math.max(0,nw)}</b></span></div><div class="delta ${d<0?"out":"ok"}">${d>0?"+":""}${d}</div></div>
  <div class="seg"><button data-act="received" class="${act==="received"?"on":""}">${t("received")}</button><button data-act="sold" class="${act==="sold"?"on":""}">${t("sold")}</button></div>
  <div class="acts"><button class="no" data-close>${t("cancel")}</button><button class="yes" id="yes">${t("confirm")}<i id="bar"></i></button></div>`);
  clearInterval(timer); if (alts.length > 1) return;
  const b = $("bar"), st = Date.now();
  timer = setInterval(() => { const k = (Date.now() - st) / 4000; if (!b.isConnected) { clearInterval(timer); return; } b.style.width = Math.min(100, k * 100) + "%"; if (k >= 1) { clearInterval(timer); commit(); } }, 50);
}
function commit() {
  if (!pend) return; clearInterval(timer);
  const {p, qty, act, txt} = pend, d = act === "sold" ? -qty : qty;
  p.stock = Math.max(0, p.stock + d);
  if (act === "sold") { S.todaySales += qty * p.sell; S.todayItems += qty; p.dead = 0; p.hist[13] += qty; }
  S.voice++; S.log.push({t: now(), pid: p.id, q: d, txt});
  lastUndo = {pid: p.id, d, act, qty}; pend = null; close();
  toast(`${t("saved")}: ${p.name} ${d>0?"+":""}${d}`, true); render();
}
function undo() {
  if (!lastUndo) return; const p = P(lastUndo.pid), u = lastUndo;
  p.stock = Math.max(0, p.stock - u.d);
  if (u.act === "sold") { S.todaySales -= u.qty * p.sell; S.todayItems -= u.qty; p.hist[13] = Math.max(0, p.hist[13] - u.qty); }
  S.voice = Math.max(0, S.voice - 1); S.log.pop(); lastUndo = null; $("toast").classList.remove("show"); render();
}
function sheet(h) { $("sheet").innerHTML = h; $("scrim").classList.add("show"); }
function close() { clearInterval(timer); $("scrim").classList.remove("show"); pend = null; }
let tt; function toast(m, u) { $("toastT").textContent = m; $("toastU").style.display = u ? "" : "none"; $("toast").classList.add("show"); clearTimeout(tt); tt = setTimeout(() => $("toast").classList.remove("show"), 4000); }
function itemSheet(p) {
  sheet(`<div class="conf">${tile(p)}<div class="grow"><b>${esc(p.name)}</b><span>${inr(p.buy)} → ${inr(p.sell)} · ${p.stock} ${t("left")}</span></div></div>
  <div class="kpis"><div class="kpi"><b>${avgD(p).toFixed(1)}</b><span>${t("perDay")}</span></div><div class="kpi"><b>${isFinite(daysLeft(p))?daysLeft(p).toFixed(1):"–"}</b><span>${t("daysLeft")}</span></div><div class="kpi"><b>${inr(p.stock*p.buy)}</b><span>${t("value")}</span></div></div>
  <div class="seg"><button data-man="-1:${p.id}">− 1 ${t("sold")}</button><button data-man="1:${p.id}">+ 1 ${t("received")}</button></div><div class="acts one"><button class="no" data-close>${t("close")}</button></div>`);
}
function goHomeAndSay(s) { if (tab !== "home") { tab = "home"; render(); } setTimeout(() => speak(s), 50); }

/* ---- events ---- */
document.addEventListener("click", e => {
  const g = e.target.closest("button"); if (!g) return; const d = g.dataset;
  if (d.tab) { tab = d.tab; render(); }
  else if (g.id === "mic") listen();
  else if (d.say) goHomeAndSay(d.say);
  else if (d.f) { filt = d.f; render(); }
  else if (d.item) itemSheet(P(d.item));
  else if (d.man) { const [a, id] = d.man.split(":"), p = P(id); p.stock = Math.max(0, p.stock + +a); if (+a < 0) { S.todaySales += p.sell; S.todayItems++; p.hist[13]++; p.dead = 0; } close(); render(); itemSheet(p); }
  else if (d.close !== undefined) close();
  else if (g.id === "yes") commit();
  else if (d.act && pend) { pend.act = d.act; confirmSheet(); }
  else if (d.alt && pend) { pend.p = P(d.alt); pend.alts = []; confirmSheet(); }
  else if (d.add) { cart[d.add] = (cart[d.add] || 0) + 1; render(); }
  else if (d.dec) { cart[d.dec]--; if (!cart[d.dec]) delete cart[d.dec]; render(); }
  else if (g.id === "saveBill") { let n = 0, tot = 0; for (const id in cart) { const p = P(id); p.stock -= cart[id]; p.hist[13] += cart[id]; p.dead = 0; n += cart[id]; tot += cart[id] * p.sell; S.log.push({t: now(), pid: id, q: -cart[id], txt: "bill"}); } S.todaySales += tot; S.todayItems += n; cart = {}; toast(`${t("saved")}: ${inr(tot)}`); render(); }
  else if (g.id === "share") { const re = S.items.filter(p => ["low","out"].includes(status(p))); const m = "Namaste, please send for Sharma General Store:\n" + re.map(p => `• ${p.name}: ${sugg(p)} ${p.unit}`).join("\n");
    sheet(`<h3>WhatsApp</h3><textarea class="msg" id="msg" readonly></textarea><div class="acts" style="margin-top:10px"><button class="no" data-close>${t("close")}</button><button class="yes" id="cp">${t("copy")}</button></div>`); $("msg").value = m; }
  else if (g.id === "cp") navigator.clipboard?.writeText($("msg").value).then(() => toast(t("copied")), () => $("msg").select());
  else if (g.id === "reset") { S = fresh(); cart = {}; render(); toast("Demo data reset"); }
  else if (g.id === "toastU") undo();
  else if (g.id === "lEn" || g.id === "lHi") { L = g.id === "lHi" ? "hi" : "en"; $("lEn").classList.toggle("on", L==="en"); $("lHi").classList.toggle("on", L==="hi"); render(); }
  else if (g.id === "exitFull") { history.replaceState(null, "", location.pathname); full(); }
});
document.addEventListener("submit", e => { e.preventDefault(); const v = $("cmd").value.trim(); if (v) { $("cmd").value = ""; speak(v); } });
document.addEventListener("input", e => { if (e.target.id === "q") { q = e.target.value; const pos = e.target.selectionStart; render(); const n = $("q"); n.focus(); n.setSelectionRange(pos, pos); } });
$("scrim").addEventListener("click", e => { if (e.target.id === "scrim") close(); });

/* full-screen app mode (#app-full) for phones */
function full() { document.body.classList.toggle("full", location.hash === "#app-full"); }
window.addEventListener("hashchange", full); full();

$("tryList").innerHTML = SAMPLES.slice(0, 5).map(s => `<button data-say="${esc(s)}">${esc(s)}</button>`).join("");
const tick = () => { $("clock").textContent = now(); }; tick(); setInterval(tick, 30000);
render();
}
