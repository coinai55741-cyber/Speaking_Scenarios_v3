// 暫時的連線檢測（測完就移除）：只連長問評分網址，記錄 DNS／TCP／TLS／回應各花多久。
// 只送 GET，不送錄音，不會用到評分次數。
const https = require("https");
const crypto = require("crypto");
const { CA_WITH_CERTUM } = require("./_lib/extra-ca");
const TARGET = "https://hakka-score.bronci.com.tw/api/v1/hakka_wav_score";
const TOKEN_SHA256 = "e100e4698f32cc464bce7d8546f03f7edc64a0aa44c2366d4b8599f3179714e0";
const LIMIT_MS = 10000;

function probe() {
  return new Promise((resolve) => {
    const t0 = process.hrtime.bigint();
    const ms = () => Math.round(Number(process.hrtime.bigint() - t0) / 1e5) / 10;
    const out = { at: new Date().toISOString(), region: process.env.VERCEL_REGION || "local", steps: {}, reached: "start" };
    let done = false;
    const mark = (k) => { out.steps[k] = ms(); out.reached = k; };
    const end = (extra) => { if (done) return; done = true; clearTimeout(timer); Object.assign(out, extra, { totalMs: ms() }); req.destroy(); resolve(out); };
    const req = https.request(TARGET, { method: "GET", ca: CA_WITH_CERTUM, agent: false }, (r) => {
      mark("response"); r.resume(); end({ ok: true, status: r.statusCode });
    });
    const timer = setTimeout(() => end({ ok: false, error: "TIMEOUT" }), LIMIT_MS);
    req.on("socket", (s) => {
      s.on("lookup", (e, address) => { if (!e) { out.address = address; mark("dns"); } });
      s.on("connect", () => mark("tcp"));
      s.on("secureConnect", () => mark("tls"));
    });
    req.on("error", (e) => end({ ok: false, error: e.code || e.message }));
    req.end();
  });
}

async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  const given = crypto.createHash("sha256").update(String(req.headers["x-check-token"] || "")).digest("hex");
  if (req.method !== "GET" || given !== TOKEN_SHA256) { res.statusCode = 404; return res.end("{}"); }
  res.statusCode = 200;
  res.end(JSON.stringify(await probe()));
}
module.exports = handler;
