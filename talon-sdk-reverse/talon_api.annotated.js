// Talon SDK – annotated reconstruction of the public surface.
//
// This is a hand-renamed pseudo-source extracted from
// `decoded/deobfuscated.js`. It is NOT meant to compile/run as-is – it is a
// readable map of what the SDK does at runtime, with the important hex
// identifiers cross-referenced in comments.
//
// Source obfuscated symbols are noted as `// orig: _0x...`.
//
// See README.md (same folder) for the full write-up.

// ---------------------------------------------------------------------------
// Backend endpoints
// ---------------------------------------------------------------------------
const TALON_BASE = {
  dev:              "http://epicgames-local.ol.epicgames.net:12080",
  ci:               "https://talon-service-ci.ecac.dev.use1a.on.epicgames.com",
  gamedev:          "https://talon-service-gamedev.ecosec.on.epicgames.com",
  prod:             "https://talon-service-prod.ecosec.on.epicgames.com",
  prod_cloudflare:  "https://talon-service-prod.ecosec.on.epicgames.com",
};

const NELLY_DISCOVERY = [
  "https://nelly-service-prod-cloudflare.ecosec.on.epicgames.com/v1/task",
  "https://nelly-service-prod-cloudfront.ecosec.on.epicgames.com/v1/task",
  "https://nelly-service-prod-fastly.ecosec.on.epicgames.com/v1/task",
  "https://nelly-service-prod-akamai.ecosec.on.epicgames.com/v1/task",
  "https://nelly-service-prod.ecbc.live.use1a.on.epicgames.com/v1/task",
];

// ---------------------------------------------------------------------------
// Per-flow state lookup (orig: _0x8701bf)
// ---------------------------------------------------------------------------
function getFlow(flowId) {
  if (!window.talon.flows[flowId]) {
    throw `attempted to access flow_id "${flowId}" but it did not exist`;
  }
  return window.talon.flows[flowId];
}

// ---------------------------------------------------------------------------
// load(config)  (orig: _0xb2e340)
// ---------------------------------------------------------------------------
async function load(config) {
  let flow = window.talon.flows[config.flow];
  if (flow) {
    flow.config = config;
    if (config.onReady && flow.session) config.onReady(flow.session);
    return;
  }

  flow = window.talon.flows[config.flow] = {
    config,
    ready: false,
    open:  false,
    loadWatchdog: setTimeout(() => {
      // SLA miss: 15 s after load() and we haven't fired challenge_ready yet
      reportPhaser(flow.config.env, "sla_miss_ready", flow.session);
    }, 15_000),
  };

  reportPhaser(config.env, "sdk_init");

  const http = axios.create({
    baseURL: TALON_BASE[config.env || "prod"],
    timeout: 25_000,
  });
  axiosRetry(http, {
    retries: 3,
    shouldResetTimeout: true,
    retryCondition: e =>
      axiosRetry.isNetworkOrIdempotentRequestError(e) || e.code === "ECONNABORTED",
    retryDelay: axiosRetry.exponentialDelay,
  });

  const init = await http.post(
    "/v1/init",
    { flow_id: config.flow, url: window.location.href },
    { withCredentials: true },
  );
  flow.session = init.data;

  reportPhaser(config.env, "sdk_init_complete", flow.session);

  injectChallengeDOM(flow);

  if (flow.session.session.plan.mode === "h_captcha") {
    await loadHCaptchaScript(flow.session.session.config?.h_captcha_config);
    renderHCaptchaWidget(flow);
  }

  flow.ready = true;
  reportPhaser(config.env, "challenge_ready", flow.session);
  clearTimeout(flow.loadWatchdog);
  flow.loadWatchdog = undefined;

  if (config.onReady) config.onReady(flow.session);
}

// ---------------------------------------------------------------------------
// execute(flowId, formData?)  (orig: _0x56155b)
// ---------------------------------------------------------------------------
async function execute(flowId, formData) {
  // Captured to be sent as `caller_stack_trace`. (orig: window.talon.entry)
  window.talon.entry = (() => { try { return new Error().stack; } catch {} })();

  const flow = getFlow(flowId);
  reportPhaser(flow.config.env, "sdk_execute", flow.session);

  flow.executeWatchdog = setTimeout(() => {
    reportPhaser(flow.config.env, "sla_miss_execute", flow.session);
  }, 15_000);

  if (formData) flow.formData = formData;
  formData = formData || flow.formData;

  if (!flow.ready || !flow.session) {
    await waitForLoad(flow.config); // (orig: _0x1fcf66)
  }

  const headers = {};
  if (flow.session.session.config.acid?.includes("argon")) {
    headers["X-Acid-Argon"] = flow.session.session.id;
  }

  const http = axios.create({
    baseURL: TALON_BASE[flow.config.env || "prod"],
    timeout: 25_000,
  });

  const exec = await http.post(
    "/v1/init/execute",
    Object.assign(
      { session: flow.session, form_data: formData },
      await collectSignals(/* finalToken = */ false), // (orig: _0x450604)
    ),
    { withCredentials: true, headers },
  );
  reportPhaser(flow.config.env, "challenge_execute", flow.session);

  if (flow.session.session.plan.mode === "h_captcha") {
    window.hcaptcha.execute(flow.widgetID, { rqdata: exec.data.h_captcha?.data });
  } else {
    await onChallengeComplete(flow, {});
  }
}

// ---------------------------------------------------------------------------
// On hCaptcha success / non-captcha auto-pass (orig: _0xa5c7a9)
// ---------------------------------------------------------------------------
async function onChallengeComplete(flow, planResults) {
  const payload = Object.assign(
    {
      session_wrapper: flow.session,
      plan_results:    planResults, // { h_captcha: { value, resp_key } } or {}
    },
    await collectSignals(/* finalToken = */ true), // (orig: _0x450604)
  );

  reportPhaser(flow.config.env, "challenge_complete", flow.session);
  showChallenge(flow, false);
  clearTimeout(flow.executeWatchdog);

  if (flow.config.onComplete) {
    flow.config.onComplete(btoa(JSON.stringify(payload)));
  }
}

// ---------------------------------------------------------------------------
// Signal collection — see README §7 for full breakdown.
// (orig: _0x450604 -> _0x5d3a51 + ChaCha20 in _0x2ce4a9)
// ---------------------------------------------------------------------------
async function collectSignals(isFinalToken) {
  const raw = {
    0:  50,                        // schema marker
    1:  new Date().toISOString(),  // _0xfef160
    2:  randomId(),                // _0x111446
    3:  { title: document.title, referrer: document.referrer }, // _0x59f875
    4:  await wasmAvailable(),     // _0x5b1986
    5:  navigatorDump(),           // _0x2669fe
    6:  canvasWebGLFingerprint(),  // _0x5e6980
    7:  await windowDump(),        // _0x20e61c
    8:  intlDump(),                // _0x34ca44
    9:  iframeSrcdocProbe(),       // _0x3ccfc3
    10: await fingerprintJS(),     // _0x1a1293
    11: inputEventBuffers(),       // _0x57996c
    12: { caller_stack_trace: window.talon.entry },
    13: includesAcid("boron") ? null : null, // currently a no-op slot
  };

  // ChaCha20-encrypt and wrap with a 12-byte nonce derived from `Date.now()/1000`,
  // a Mersenne-Twister keystream and per-key shuffles. The result fields are:
  //   { ewa: "b", kid: <obfuscated runtime string> } merged on top of the
  //   ciphertext object.
  return Object.assign({}, encryptSignals(raw), { ewa: "b", kid: kidForVersion() });
}

// ---------------------------------------------------------------------------
// Phaser telemetry (batched every 2 s)  (orig: _0x51bb5b / _0xbde610)
// ---------------------------------------------------------------------------
const phaserBuffer = []; // up to 50 events, drained on a 2 s setInterval
function reportPhaser(env, event, session) {
  phaserBuffer.push({ event, timestamp: new Date().toISOString() });
  // ... POST /v1/phaser/batch with axios-retry, optional X-Acid-Xenon header
}

// ---------------------------------------------------------------------------
// "nelly" CDN probe  (orig: _0x2a359c)
// ---------------------------------------------------------------------------
async function nelly(discoveryUrls, source = "talon", probability = 0.05) {
  if (Math.random() >= probability) return; // weighted dice
  const task = await tryEachAxiosGet(discoveryUrls);
  const results = {};
  for (const sub of task.sub_tasks) {
    await sleep(100);
    try {
      await fetch(sub.endpoint, { method: "GET", mode: "no-cors", headers: NO_CACHE });
      results[sub.task_id] = { provider: sub.provider, successful: true };
    } catch (e) {
      results[sub.task_id] = { provider: sub.provider, successful: false, error: e.message };
    }
  }
  // Augment with PerformanceResourceTiming.duration for each endpoint
  // ... then POST report to the first reachable task.report_to[i].endpoint.
}

// ---------------------------------------------------------------------------
// Public surface (orig: window.talon = {...} block)
// ---------------------------------------------------------------------------
if (!window?.talon) {
  window.talon = {
    flows: {},
    load,
    loadSync(cfg)        { /* await waitForLoad(cfg); load(cfg) */ },
    waitForLoad,
    execute,
    executeSync(flow, fd){ /* execute + Promise wrapping onComplete/onError/onClosed */ },
    remove(flow)         { /* tear down DOM, clear watchdogs */ },
    reset(flow)          { /* re-fire onReady with cached session */ },
    close(flow)          { /* hide modal, fire onClosed */ },
    debug: { openDialog, closeDialog: close, nelly: () => nelly(NELLY_DISCOVERY, "talon", 1) },
    entry: "",
  };
  setInterval(flushPhaserBatch, 2000);
  bindInputEventListeners(); // mousemove/down/up, wheel, touch{start,end,move}, scroll, keydown/up, resize, paste
  nelly(NELLY_DISCOVERY, "talon", 0.05);
}
