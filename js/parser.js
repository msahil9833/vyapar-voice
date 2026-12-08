/* VyaparVoice — voice command parser
   Turns text like "5 Parle-G aaye" or "do Maggi bike" into
   { qty, act: "received" | "sold", ask, hits: [products], exact }.
   Rule-based on purpose: works with little data and is easy to explain. */
window.VV = window.VV || {};

VV.NUM = {one:1,ek:1,"एक":1,two:2,do:2,"दो":2,three:3,teen:3,tin:3,"तीन":3,four:4,char:4,chaar:4,"चार":4,five:5,paanch:5,panch:5,pach:5,"पांच":5,"पाँच":5,six:6,chhe:6,chah:6,che:6,"छह":6,"छः":6,seven:7,saat:7,sat:7,"सात":7,eight:8,aath:8,ath:8,"आठ":8,nine:9,nau:9,"नौ":9,ten:10,das:10,"दस":10,twelve:12,barah:12,dozen:12,darjan:12,"दर्जन":12,fifteen:15,pandrah:15,twenty:20,bees:20,"बीस":20,thirty:30,tees:30,fifty:50,pachas:50,half:.5,aadha:.5,adha:.5,"आधा":.5};
VV.SOLD = ["sold","sell","sale","sales","bika","bike","biki","becha","beche","bechi","gaya","gaye","बिका","बिके","बिकी","बेचा","बेचे"];
VV.GOT  = ["received","receive","got","came","added","add","aaye","aaya","aayi","aye","aa","mile","mila","mili","kharida","kharide","आए","आये","आया","आई","मिले","मिला","खरीदे"];
VV.ASK  = ["how","much","kitna","kitne","bacha","bache","left","कितना","कितने","बचा","बचे"];
VV.STOP = ["kg","pack","packet","packets","of","the","hai","h","ka","ki","ke","is"];

/* Levenshtein edit distance, for fuzzy item matching */
VV.lev = function (a, b) {
  const m = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    let p = m[0]; m[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const c = m[j];
      m[j] = Math.min(m[j] + 1, m[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1));
      p = c;
    }
  }
  return m[b.length];
};

VV.parse = function (txt, items) {
  const words = txt.toLowerCase().replace(/[?.,!]/g, " ").split(/\s+/).filter(Boolean);
  let qty = null, act = null, ask = false;
  const rest = [];
  for (const w of words) {
    if (/^\d+(\.\d+)?$/.test(w) && qty === null) qty = +w;
    else if (VV.NUM[w] !== undefined && qty === null) qty = VV.NUM[w];
    else if (VV.SOLD.includes(w)) act = "sold";
    else if (VV.GOT.includes(w)) act = "received";
    else if (VV.ASK.includes(w)) ask = true;
    else if (!VV.STOP.includes(w)) rest.push(w);
  }
  const phrase = rest.join(" ");
  const scored = items.map(p => {
    const toks = [...new Set([p.name.toLowerCase(), ...p.al].join(" ").split(/[\s-]+/))].filter(x => x.length > 1);
    let matched = 0, best = 9;
    for (const r of rest) {
      let b = 9;
      for (const tok of toks) b = Math.min(b, VV.lev(r, tok) / Math.max(tok.length, 3));
      if (b <= 0.34) matched++;
      best = Math.min(best, b);
    }
    for (const a of p.al) if (a.includes(" ") && phrase.includes(a)) matched++;
    return { p, matched, best };
  }).filter(o => o.matched > 0).sort((a, b) => b.matched - a.matched || a.best - b.best);
  return {
    qty: qty ?? 1,
    act, ask,
    hits: scored.slice(0, 3).map(o => o.p),
    exact: scored.length === 1 || (scored.length > 1 && (scored[0].matched > scored[1].matched || scored[0].best < scored[1].best))
  };
};
