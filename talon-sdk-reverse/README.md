# Talon SDK — Reverse Engineering Notes

Source: `https://talon-website-prod.ecosec.on.epicgames.com/talon_sdk.js`
(captured 2026-04-29, 530,090 bytes, single bundled+obfuscated webpack file)

The SDK is the front‑end half of Epic Games' **Talon** anti‑bot / captcha
platform (the same system that gates Epic Games Store / Fortnite logins,
purchases, account creation, etc.). The website name (`talon-website-prod`)
serves the SDK; the brain lives at `talon-service-prod.ecosec.on.epicgames.com`.

This folder contains:

| File | Description |
| --- | --- |
| `talon_sdk.min.js` | Original obfuscated SDK as fetched. |
| `talon_sdk.beautified.js` | `js-beautify` reformatted version (still obfuscated). |
| `decoded/deobfuscated.js` | `webcrack` deobfuscated single-file output (string-array decoded, control-flow flattening removed, etc.). |
| `decoded/*.js` | The 35 individual webpack modules webcrack was able to extract. |
| `decoded/bundle.json` | Webpack module map. |

The remainder of this README is the high-level reverse-engineering write-up
of how the SDK works, what it sends, and what each public API does.

---

## 1. Pipeline applied to the SDK

```
talon_sdk.js (obfuscated, single line)
  ├── js-beautify     → talon_sdk.beautified.js  (~8.3k lines, still mangled)
  └── webcrack        → decoded/deobfuscated.js  (~12.3k lines, readable)
                        decoded/*.js             (modules unpacked)
```

webcrack's stats on the file:

```
String Array         length 4306, rotate=true, decoder=a0_0x2ba2
prepare              1431 changes
inline-decoder-wrappers   8941 changes
inline-decoded-strings    8250 changes
deobfuscate (total)       21798 changes
unminify                  17662 changes
Bundle: webpack, 35 modules, entry id (empty / IIFE)
```

So the original SDK is an obfuscator-io output (string array + rotation +
control-flow flattening + dead-code injection + decoder wrappers) wrapped
around a minified webpack bundle.

## 2. Webpack module inventory

Most modules are vendored npm libraries. Identified roles:

| Module ID | Role |
| --- | --- |
| `130` | `is-retry-allowed` (errno blacklist used by `axios-retry`). |
| `151` | `crypt` utf8/bin codecs. |
| `939` | `crypt` byte/word/base64 helpers. |
| `503` | `md5` (the JS md5 implementation). |
| `987` | `tlsh` digest entry point. |
| `651`, `569` | `tlsh` impl + custom error type. |
| `633`, `756` | `regenerator-runtime`. |
| `40`, `42`, `56`, `113`, `134`, `138`, `148`, `180`, `181`, `186`, `187`, `206`, `314`, `463`, `466`, `540`, `577`, `601`, `659`, `738`, `812`, `825`, `949` | `axios`, `axios-retry`, `style-loader`, helper polyfills, base‑typeof / `_typeof` helpers, etc. |
| `636` | The challenge dialog's CSS (style-loader chunk). |
| `72` | Webpack runtime hooks for style-loader. |

The "interesting" Talon-specific code is **not** in any of those modules; it
all lives at the top of the IIFE in `decoded/deobfuscated.js` (~lines 4100‑12260).
That's where the rest of this document focuses.

## 3. Public API: `window.talon`

The SDK self-installs itself onto `window.talon` (only if not already
present). Call surface:

```
window.talon = {
  flows:       {},                       // per-flow state, keyed by flow id
  load(cfg),                             // start a flow; cfg = { flow, env, onReady, onError, onComplete, onClosed, onExpired }
  loadSync(cfg),                         // returns a Promise that resolves once challenge_ready
  waitForLoad(cfg),                      // promisifies onReady/onError without sending
  execute(flowId, formData?),            // trigger captcha; resolves via onComplete
  executeSync(flowId, formData?),        // promise version
  remove(flowId),                        // tear down DOM, watchdogs
  reset(flowId),                         // re-fire onReady with the existing session
  close(flowId),                         // close challenge UI

  debug: {
    openDialog(flowId),                  // force-show challenge dialog
    closeDialog(flowId),
    nelly()                              // force-run the "nelly" probe (see §7)
  },

  entry: ""                              // captured Error().stack from latest execute() call
}
```

`load()` config (typed informally):

```ts
type TalonConfig = {
  flow:        string;                       // tenant-defined flow id ("login", "register", ...)
  env?:        "dev"|"ci"|"gamedev"|"prod"|"prod_cloudflare";  // default "prod"
  onReady?:    (session: SessionWrapper) => void;
  onError?:    (msg: string) => void;
  onComplete?: (token: string) => void;      // base64(JSON) verdict token, post to your backend
  onClosed?:   () => void;
  onExpired?:  () => void;
};
```

## 4. Backend endpoints

Resolved from the SDK source:

```
prod              https://talon-service-prod.ecosec.on.epicgames.com
prod_cloudflare   https://talon-service-prod.ecosec.on.epicgames.com   (alias)
gamedev           https://talon-service-gamedev.ecosec.on.epicgames.com
ci                https://talon-service-ci.ecac.dev.use1a.on.epicgames.com
dev               http://epicgames-local.ol.epicgames.net:12080
```

Three Talon HTTP routes are used:

1. `POST /v1/init`
   Body: `{ flow_id, url }`. Cookies: `withCredentials: true`.
   Response: `{ session: { id, ip_address, flow_id, plan: { mode, h_captcha?: { site_key } }, config: { acid?, h_captcha_config? } } }`.
   Retry: `axios-retry` with 3 retries, exponential backoff, network/idempotent + `ECONNABORTED`.

2. `POST /v1/init/execute`
   Body: `Object.assign({ session, form_data }, await collectSignals(false))`.
   May add `X-Acid-Argon: <session.id>` if `session.config.acid` includes
   `"argon"`. Returns the per-mode challenge data, e.g. `{ h_captcha: { data: <rqdata> } }`.

3. `POST /v1/phaser/batch`
   The "phaser" telemetry/event pipeline. Batched events of the form
   `{ event, session, timing, errors }` are pushed into a 50-deep buffer
   (`_0x523efe`) and flushed every 2000ms by a `setInterval` task
   (`_0xbde610`). Adds `X-Acid-Xenon: <session.id>` if `session.config.acid`
   contains `"xenon"`.

Phaser event names actually emitted by the SDK:

```
sdk_init                           (load() called)
sdk_init_complete                  (after /v1/init returns)
challenge_ready                    (DOM + hCaptcha widget mounted)
sla_miss_ready                     (15s watchdog from load() fired)
sdk_execute                        (execute() called)
sla_miss_execute                   (15s watchdog from execute() fired)
challenge_execute                  (after /v1/init/execute returns)
challenge_opened                   (modal shown)
challenge_closed                   (modal closed)
challenge_complete                 (verdict produced)
challenge_rejected_answer          (hCaptcha "challenge-error")
challenge_error                    (other hCaptcha error-callback)
sdk_error                          (caught exceptions)
```

## 5. Challenge plan modes

The SDK currently implements two `plan.mode` branches:

* `h_captcha` — the only "real" challenge. The SDK injects
  `https://js.hcaptcha.com/1/api.js?onload=hCaptchaLoaded&render=explicit&uj=true[&endpoint=...&imghost=...&reportapi=...&assethost=...]` (the `sdk_*`
  values come from the server's `h_captcha_config`), waits for
  `window.hCaptchaReady`, then renders an **invisible** hCaptcha into a
  hidden `#h_captcha_checkbox_<flow_id>` div and a visible challenge
  container `#h_captcha_challenge_<flow_id>` inside the modal.
  Captcha solve calls `window.hcaptcha.getRespKey(widgetID)` and reports
  `{ value, resp_key }`. `execute()` calls `hcaptcha.execute(widgetID, { rqdata })`
  with the `data` returned by `/v1/init/execute`.
* anything else → resolves immediately with empty `plan_results: {}`
  (this is what the server uses to silently pass low‑risk traffic).

## 6. The verdict token (`onComplete`)

When the challenge succeeds, the SDK builds:

```js
const payload = Object.assign(
  { session_wrapper: flow.session, plan_results: { h_captcha: { value, resp_key } } },
  await collectSignals(true)  // _0x450604(_, true)
);
config.onComplete(btoa(JSON.stringify(payload)));
```

So **the value passed back to the integrator is `base64(JSON(payload))`**.
Your backend then forwards this to the Talon service for verification.

## 7. The fingerprint / signal payload — `collectSignals` (`_0x450604`)

This is the heart of the SDK. It builds an object with these keys before
encrypting them:

| key (numeric, see code) | producer | content |
| --- | --- | --- |
| `0` | constant `50` | SDK version / payload schema marker. |
| `1` | `_0xfef160()` | `new Date().toISOString()` |
| `2` | `_0x111446()` | 16-hex-digit random id (with a 3-char repeat tail when `session.config.acid` contains `"iridium"`). |
| `3` | `_0x59f875()` | `{ title, referrer }` from `document`. |
| `4` | `_0x5b1986()` async | WebAssembly availability probe (`new WebAssembly.Module(<minimal wasm>)`). Returns boolean. |
| `5` | `_0x2669fe()` | `navigator.*` dump: userAgent, platform, language(s), hardwareConcurrency, deviceMemory, product(Sub), vendor(Sub), webdriver, maxTouchPoints, cookieEnabled, full enumerable property list, `connection.rtt`. |
| `6` | `_0x5e6980()` | Canvas + WebGL fingerprint (cached): `{ canvas_fingerprint: { length, num_colors, md5, tlsh }, parameters: { renderer, vendor } }`. The reference text drawn is `"👾 https://www.epicgames.com/site/en-US/careers 🔒 https://hackerone.com/epicgames 🕹️"` rendered at 600x50 with mixed gradients, then md5-and-tlsh hashed. |
| `7` | `_0x20e61c()` async | `{ location, history, screen, performance: { memory, resources[] }, device_pixel_ratio, dark_mode, chrome, property_list }`. The `property_list` walker also detects `atob` symbol leaks (a known headless-Chrome detection trick: it Symbol-tags `atob`, counts `Object.getOwnPropertySymbols` to see if Puppeteer / CDP swallowed them, and substitutes `"atob​"` (with a zero-width joiner) when so). |
| `8` | `_0x34ca44()` | `{ timezone_offset, format: { calendar, day, locale, month, numbering_system, time_zone, year } }` from `Intl.DateTimeFormat`. |
| `9` | `_0x3ccfc3()` | `{ sd_recurse }` — `<iframe>.srcdoc` support. |
| `10` | `_0x1a1293()` async | FingerprintJS Pro / OSS — `_0x4a4be3.load({ monitoring: false }).get()`, then re-hashes selected component groups (fonts/plugins/audio/canvas/screen) using `hashComponents`. Returns `{ version, visitor_id, confidence, hashes: { fonts, plugins, audio, canvas, screen } }`. |
| `11` | `_0x57996c()` | The throttled circular buffer of recent input events: mousemove, mousedown, mouseup, wheel, touch{start,end,move}, scroll, keydown, keyup, resize, paste — each capped at 50 (mousemove/touchmove/scroll/wheel are throttled at 100‑500 ms). Captures coords / deltas / target tag id+classes / paste indicator / cmd-c/cmd-v shortcut flags. |
| `12` | `{ caller_stack_trace: talon.entry }` | Captured at `execute()` time via `new Error().stack`. Lets the server detect which page/script invoked `execute`. |
| `13` | conditional | Set to `null` unless `session.config.acid` includes `"boron"` — which adds an extra (currently `null`-valued) signal slot for a future "boron" experiment. |

The whole object is then run through `_0x2ce4a9(payload)` which:

1. Generates a 32‑bit Mersenne‑Twister (`_0x4c83d0`) seeded with
   `Math.floor(Date.now()/1000)` (the `_0x81e4b0 = 19650218` constant is the
   default MT init value).
2. For each `Object.entries(payload)`: emits `[len(value)] [randomShuffle(key)] [value]`
   bytes via `_0x41e885` and the inner anonymous serializer, optionally
   applying gzip (`_0x43708a = pako.deflate`) when the per-call flags say so.
3. ChaCha20 encrypts (`_0x27717f` is the ChaCha20 quarter-round; the magic
   `1634760805 / 857760878 / 2036477234 / (391588662 ^ 2088193602)` are the
   ChaCha "expand 32-byte k" constants) using a per-payload key derived from
   the current second + an MT-rolled stream, with a custom 12-byte nonce.
4. Returns `{ "<obfuscated key 209,62>": btoa(<3-word tweak> || <ts> || <ciphertext>) }`,
   then merges:

   ```js
   { ewa: "b", kid: <obfuscated string lookup _0x5af086(209,62)> }
   ```

   into the result. Both keys are dynamically resolved from the obfuscator's
   string table at runtime — they spell the field names the Talon service
   expects on the wire.

The output is mixed back into `/v1/init/execute`'s body and into the final
`onComplete` token, so the server can verify both the captcha answer and the
encrypted environmental fingerprint. Without re-running a real browser, you
can't reproduce a valid `kid`/`ewa`-blob: it depends on canvas+WebGL+font
hashes and on real input event timing buffers.

## 8. The "nelly" subsystem

`_0x2a359c(discoveryUrls, "talon", probability)` is invoked twice:

* On boot, with probability `0.05`.
* From `talon.debug.nelly()` with probability `1.0`.

Discovery URLs are 5 randomized variants:

```
https://nelly-service-prod-cloudflare.ecosec.on.epicgames.com/v1/task
https://nelly-service-prod-cloudfront.ecosec.on.epicgames.com/v1/task
https://nelly-service-prod-fastly.ecosec.on.epicgames.com/v1/task
https://nelly-service-prod-akamai.ecosec.on.epicgames.com/v1/task
https://nelly-service-prod.ecbc.live.use1a.on.epicgames.com/v1/task
```

It GETs a `task` description from one of them, then:

* For each `sub_tasks[i]` issues a `fetch(endpoint, { mode: "no-cors" })`,
  awaits 100 ms between sub-tasks.
* Polls `performance.getEntriesByType("resource")` to read the e2e duration
  Chrome measured for those requests.
* POSTs the aggregated `{ source: "talon", encountered_report_error, results, provider }`
  to each of `task.report_to[i].endpoint`, returning on the first success.

Effectively, this is **Epic's anti-DDoS / CDN-health probing** ("nelly")
piggy-backing on the Talon SDK to measure CDN reachability/perf from the
client's network.

## 9. Modal UI

The challenge modal is a `<div id="talon_container_<flow_id>">` injected
into `document.body`, fixed-positioned, started hidden. Markup template
(post-substitution):

```html
<div class="talon_challenge_container">
  <a onclick='talon.close("{{flowID}}")' class="talon_close_button">
    <img src="{{close}}" alt="Close"/>
  </a>
  <div class="talon_challenge_header">
    <img class="talon_logo" src="{{logo}}" alt="Epic Games Logo"/>
    <h1>{{challengeTitle}}</h1>
    <h4>{{challengeSubtitle}}</h4>
    <p><b>{{sessionID}}</b>: {{sessionIDValue}} | <b>{{ipAddress}}</b>: {{ipAddressValue}}</p>
    <div id="talon_error_container_{{flowID}}" class="talon_error_container">
      <p id="talon_error_message_{{flowID}}">{{errorMessage}}</p>
      <button onclick='talon.execute("{{flowID}}"),document.getElementById("talon_error_container_{{flowID}}").style.display="none"'>TRY AGAIN</button>
    </div>
  </div>
  <div id="h_captcha_challenge_{{flowID}}" class="h_captcha_challenge"></div>
</div>
```

The `{{logo}}` and `{{close}}` placeholders are replaced with inline base64
SVGs: an Epic shield and a close-X. Both are baked into the SDK source and
contain no user data.

`i18n` strings live in module-level objects (`_0x4a8232`, `_0x196292`, …)
keyed by language tag, with the standard set of supported locales:
`ar de(-DE) en(-US) es(-ES|MX) fr(-FR) it(-IT) ja(-JP) ko(-KR) pl(-PL) pt(-BR) ru(-RU) th tr zh(-CN|TW)`.
Default is `en-US` (`_0x196292`).

The CSS shipping with the bundle (module 636 + style-loader runtime) sets
the background `#101014`, white text, centered flex layout, opacity/visibility
toggling.

## 10. Anti-bot / hardening tricks worth noting

The SDK contains several tells beyond standard fingerprinting:

* **Atob symbol-leak detector** (`_0x20e61c`): writes 0..N `Symbol.for(i)` keys
  onto `atob`, asks `Object.getOwnPropertySymbols(atob).length`; mismatch ⇒
  some agent (puppeteer-stealth etc.) is intercepting `Object.getOwnPropertySymbols`.
* **`webdriver` flag** (`navigator.webdriver`).
* **Chrome boolean** (`!!window.chrome`).
* **Property list diff**: enumerates `Object.keys(navigator)` and `Object.keys(window)`
  (via `_0x53c368`) so the server sees added/missing globals from injected helpers.
* **Caller stack trace**: `talon.entry = new Error().stack` at `execute()`-time so
  the server can see whether `execute` was triggered from an actual user click
  in the page or from page-injected automation.
* **iframe `srcdoc` support probe** (`sd_recurse`) — old recursing-iframe
  detection.
* **WASM probe** — silently runs `new WebAssembly.Module(<empty wasm>)`; many
  headless / locked-down browsers fail this.
* **String-array obfuscator** with rotated indices, control-flow flattening
  via `"0|2|1|..."` switch-based predicates, dead branch comparisons against
  random 5-char tokens — mainly an analyst-deterrent, not a security boundary.

## 11. ACID feature flags

The string `session.config.acid` is sniffed for these substrings, which
toggle wire-protocol variants:

| Substring | Effect |
| --- | --- |
| `argon`   | Adds `X-Acid-Argon: <session.id>` to `/v1/init/execute`. |
| `xenon`   | Adds `X-Acid-Xenon: <session.id>` to `/v1/phaser/batch`. |
| `boron`   | Adds the `13`-th signal slot in the encrypted payload. |
| `iridium` | Mutates the random id from `_0x111446` (16-hex chars + 3-hex tail). |

These are clearly experiment / chemistry-themed rollout knobs the Talon
backend can flip server-side.

## 12. Putting it together — what an integrator does

```js
talon.load({
  flow: "login",
  env:  "prod",
  onReady:    s   => console.log("captcha mounted", s),
  onComplete: tok => fetch("/api/login", {
                       method: "POST",
                       body: JSON.stringify({ user, pass, talon: tok }),
                     }),
  onError:    msg => alert(msg),
  onClosed:   ()  => {},
  onExpired:  ()  => talon.execute("login"),
});

submitButton.onclick = () => talon.execute("login");
```

Server-side, the `talon` token (the base64 JSON above) is forwarded to the
Talon service for verification along with the user's submitted form data.
The service replies with a verdict (allow / challenge / block), which Epic
wraps into the rest of the eosauth/login flow.

---

### Caveats

* `decoded/deobfuscated.js` is the result of automated deobfuscation. The
  high-level structure is faithful, but identifiers remain machine-mangled
  (`_0xb2e340`, `_0x55cfcd`, …). The cross-references in this README pin
  every important function to a hex symbol so you can grep for them.
* The ChaCha20 + serialization core (`_0x27717f`, `_0x2ce4a9`, `_0x12d243`)
  was lifted under heavy control-flow flattening; the *cryptographic*
  primitives are clearly ChaCha20 (32-byte key, 12-byte nonce, 20 rounds,
  the Sigma constants), but the exact key-schedule mixing in
  `_0x12d243`'s 32-byte secret table is intentionally obfuscated. If you
  want to *replay* tokens you'd need to either (a) instrument the live SDK
  in a real browser and snapshot the produced `kid`/`ewa` blobs, or
  (b) translate `_0x12d243` byte-by-byte after stripping its embedded
  `_0x5af086` lookups — both are mechanical but tedious.
* The SDK is a moving target; Epic redeploys it. Module ids and obfuscator
  keys will drift between versions, but the API surface
  (`talon.load/execute/...`, the three `/v1/*` endpoints, the phaser
  events, the nelly probe, the hCaptcha plan) has been stable for years.
