/* Everything needed to scan is cached here; camera frames never pass through it. */
const VERSION = "1.13.3";
const FEATURES = ["code128-lab", "live-pos", "integration-examples", "camera-controls", "comparison-benchmark"];
const SCOPE = new URL(self.registration.scope);
const CACHE_PREFIX = `barcode-camera:${SCOPE.href}:`;
const CORE_PATHS = [
  "./", "./index.html", "./styles.css", "./scan-policy.js", "./app.js", "./scanner-worker.js",
  "./pos-policy.js", "./frame-analysis.js", "./capture-selection.js", "./camera-constraints.js", "./capture-geometry.js",
  "./qr-geometry.js", "./qr-recovery.js",
  "./linear-signal.js", "./qr-signal.js", "./qr-damage.js", "./frame-fusion.js",
  "./sdk/scanner.js", "./sdk/capture-tools.js", "./sdk/controls.js", "./sdk/controls.css", "./LICENSE.txt",
  "./embed.js", "./embed/", "./embed/index.html", "./embed/widget.js", "./embed/widget.css",
  "./benchmark/", "./benchmark/index.html", "./benchmark/benchmark.css", "./benchmark/benchmark.js",
  "./benchmark/adapters.mjs", "./benchmark/metrics.mjs", "./benchmark/recorder.mjs",
  "./examples/", "./examples/index.html", "./examples/examples.css", "./examples/offline.js",
  "./examples/plain/", "./examples/plain/index.html", "./examples/plain/app.js",
  "./examples/embed/", "./examples/embed/index.html", "./examples/embed/demo.js", "./examples/embed/demo.css",
  "./examples/pos/", "./examples/pos/index.html", "./examples/pos/app.js", "./examples/pos/cart.mjs",
  "./examples/pos/labels/tea.svg", "./examples/pos/labels/tea.png",
  "./examples/pos/labels/oats.svg", "./examples/pos/labels/oats.png",
  "./examples/pos/labels/bag.svg", "./examples/pos/labels/bag.png",
  "./vendor/zxing-reader.js", "./vendor/zxing_reader.wasm",
  "./independent-reader.js", "./vendor/zbar/index.js", "./vendor/zbar/zbar.wasm", "./vendor/zbar/LICENSE.txt",
  "./vendor/public-sans-latin.woff2", "./manifest.webmanifest",
  "./icon.svg", "./icon-192.png", "./icon-512.png",
  "./vendor/THIRD-PARTY.txt", "./vendor/ZXING-WASM-LICENSE.txt",
  "./vendor/ZXING-CPP-LICENSE.txt", "./vendor/ZXING-WASM-CPP-LICENSE.txt",
  "./vendor/PUBLIC-SANS-LICENSE.txt",
  "./lab/", "./lab/index.html", "./lab/lab.css", "./lab/lab.js", "./lab/lab-policy.js",
  "./code128-lab-worker.js", "./engine/code128-decoder.js", "./engine/code128-detector.js",
  "./engine/code128-engine.js", "./engine/THIRD-PARTY.txt"
];
// BEGIN GENERATED OFFLINE MANIFEST
const MANIFEST_REVISION = "732b924a90cba482ddd6c8463d24e8897f8c0a1071a4a0cb333187a3d1b1ff74";
const CORE_HASHES = {
  "./": "2cc6cebbf3de3d5a29b4399eec38bcb4d960f362c2220384dad1738055253be6",
  "./LICENSE.txt": "b210485b14430e7a0145439c3d6999538d1ce865a33b9bd50039b2614476e3b8",
  "./app.js": "b44cefdca2c388a009a198d35a91c361dc4ea835d89cb3ddd7b9d7bb14e8860a",
  "./benchmark/": "16325a8061adbc8b435ee316e92e63e3e2193023997619c45ab59d82102cee22",
  "./benchmark/adapters.mjs": "9f651548cf952bd6788d53707a76a660e794ab4e45a20876a7591c74bd54b00f",
  "./benchmark/benchmark.css": "271585e41fa013a4a2cdfaa4bfd288139ecb5cc5d8e017a0943b8e61630af66a",
  "./benchmark/benchmark.js": "1c04f8d52da8b9dfa8e1a7ff9fc8d4088348a7ec8c870bd03aa5c26aa562c266",
  "./benchmark/index.html": "16325a8061adbc8b435ee316e92e63e3e2193023997619c45ab59d82102cee22",
  "./benchmark/metrics.mjs": "b0404b8ebaf1c6b97028dd1d4e05968d1c836b97cc5d82b0f4c2b6bd94d9659c",
  "./benchmark/recorder.mjs": "b09c80b6b9dc9bc9e0ebfbeb424055030f41ab7cd3fc41ba54b5bdc55c4921a8",
  "./camera-constraints.js": "0a7886e7d43815fca8a7c7719dfa444acb4136ee88378a879b8850663100701d",
  "./capture-geometry.js": "1c33f977c50f2d4848c6d891fc4bc9930cc47e0b430b7beff11f208049c3da3b",
  "./capture-selection.js": "7eb2413760636bcc91cb5af9ec1861ec90e9994e00e4d3fa257d55e12614d189",
  "./code128-lab-worker.js": "cc20b1dfdb27661c0faefc7ea00ad69fcd5548cad8aa8b18b5fc8d134c5d85f0",
  "./embed.js": "b5dd8d3f9dd31c3cef9430b7043ed45e38cafa794b907cc3c59a81728febf153",
  "./embed/": "63cc6b2d272b2f80e073264527c4e4316347d5df0250f19bd50601380361d169",
  "./embed/index.html": "63cc6b2d272b2f80e073264527c4e4316347d5df0250f19bd50601380361d169",
  "./embed/widget.css": "9f1de40526e97e28c10071e9ba1b2bd5e75e915978bf2869756bdf9f2f89b96d",
  "./embed/widget.js": "d73239165a86e659c8b6f6c7c5e1afdd2fd9f26a5df9af7b1a86cc43a68a516f",
  "./engine/THIRD-PARTY.txt": "1ab7a56eed0262a46cb5a9ab749b0a7d27a1a496bc25b1161a983958c47d4a42",
  "./engine/code128-decoder.js": "09dda1f3a9af3c80ea0cbfac5ef109ff6c761aeb9967ea71610b0823b5afe96a",
  "./engine/code128-detector.js": "b4193b183b7634ca085b16ce746f3a4a3b7a600bca7929dcbb1edc27d028759f",
  "./engine/code128-engine.js": "6e7283484db60f0d65dc876403da52d28bded86541dd91810eb034ddc51806fb",
  "./examples/": "3e8bf42639df4b3a95a9ababf846f79bd6f2eaf91308c8996ccbb681bab50784",
  "./examples/embed/": "4006d10e51e366e459d5f194f07df6b96d40940508e6ddfacd51181ae7518092",
  "./examples/embed/demo.css": "4bf322f69e8099f11eba977fa39326c4e7bd10deba90c7b5d4adbcba16cfff08",
  "./examples/embed/demo.js": "3976080727d1ef12f4458b870a14d3a7cb1db38802f262c4bd449014d68b695b",
  "./examples/embed/index.html": "4006d10e51e366e459d5f194f07df6b96d40940508e6ddfacd51181ae7518092",
  "./examples/examples.css": "9626d2ff845129dfbd5ac77d45d381047a2036c55c640671ad85622fd6212043",
  "./examples/index.html": "3e8bf42639df4b3a95a9ababf846f79bd6f2eaf91308c8996ccbb681bab50784",
  "./examples/offline.js": "4e17174253782bcc59a3f8475dade199b53c77a8d7110f71e174832469840df3",
  "./examples/plain/": "f7a1e77ad450a2a1c06b1ccf00bb40a27e2dea6fc273e39f18c5c6d7d3f0bb8e",
  "./examples/plain/app.js": "48d8e7752dce09723840da2d6fe1be7cdeef9e8746eb7e73b7a29121a54bf19f",
  "./examples/plain/index.html": "f7a1e77ad450a2a1c06b1ccf00bb40a27e2dea6fc273e39f18c5c6d7d3f0bb8e",
  "./examples/pos/": "cd95ff8962c4add98b3a82a90c149d9b4e626a1d25f5eb34dd2c4dcdb20df830",
  "./examples/pos/app.js": "57ca034df539effbf9af1074ace6cbbbb7e2f4b37eddd36358ab05858422b793",
  "./examples/pos/cart.mjs": "a441e91c9777ba2b90ae8b768e8e39fccd243879e7a6995271022e8f59a88e06",
  "./examples/pos/index.html": "cd95ff8962c4add98b3a82a90c149d9b4e626a1d25f5eb34dd2c4dcdb20df830",
  "./examples/pos/labels/bag.png": "37db1bcbe32cacfea749872ec34a06564e49fde200491e0b8931af46c4cb2135",
  "./examples/pos/labels/bag.svg": "4e9aac347ced9a6d2b063766cdf6c4700c5b44b10641792d1a7b2e8fbb103c16",
  "./examples/pos/labels/oats.png": "c61d52c3ffa399caac59a31fb2116e1926deca30b2f0ff4008740cd05b2aecc4",
  "./examples/pos/labels/oats.svg": "b40a7de72b467431906aaa038d2395fb182b121b644d4aecae766479a6f0104a",
  "./examples/pos/labels/tea.png": "69b3a9fe0a7b852eb48a04bd1886446a1b0c0663284e882ac2fc6e51e1efe678",
  "./examples/pos/labels/tea.svg": "bff7853aeb7ccec05bbc6ecc71fdd2551f20c53bd9405638e120364576b3e4bc",
  "./frame-analysis.js": "8b237efb6be94b4066c8fc32a9fcacb03e0d3930d331109335715a21ecd7737e",
  "./frame-fusion.js": "f074cee6960f9886ffcf15a5209223f63fb08b1030b1f5de13244d8be638d7a6",
  "./icon-192.png": "6d46ed6b1393e510ce83ba60f674e25a3207105405787da74422473439ae3d9a",
  "./icon-512.png": "a674b0cfea6013cb1436c97b3447d64d537b2e97836249c58f96e5aa7ea11c4c",
  "./icon.svg": "43bfc9ffa2838dcb27ba5d00747830b5bc2c76845db0699666545d0098baf564",
  "./independent-reader.js": "8428bbd9ff0b391dbea21a7877684dd48e76dc1824e9c5fe86adbb6d3eb17a00",
  "./index.html": "2cc6cebbf3de3d5a29b4399eec38bcb4d960f362c2220384dad1738055253be6",
  "./lab/": "5a97c8992f265c7d2b8a35c852f7cdbc7d49d7f2046d8b5c2259daa19b69931f",
  "./lab/index.html": "5a97c8992f265c7d2b8a35c852f7cdbc7d49d7f2046d8b5c2259daa19b69931f",
  "./lab/lab-policy.js": "479585cefe6eb5dab6873794e49e4b4a2ff6074ca968f7b8a4118c92af602e3b",
  "./lab/lab.css": "40da1082c60f404b3bf6ae3be6de005cec7362eae0ff911bbd2b37129b273464",
  "./lab/lab.js": "ed262236a7389d321d2ded749b730d5c43330a9046598dc8f252142f15c426b0",
  "./linear-signal.js": "bb98e7d8c31c47641bbe79f549824413d9436618b4d95eb42c3ffacce7eadc38",
  "./manifest.webmanifest": "6e2d8de91cc1f1f4022c68ec76c8d1d574db90cfe09dc8eb866ad73cc9fec4e0",
  "./pos-policy.js": "f7a8bff17423ade661de4ff6df42c888f2e968ecc78d6319a23f0c675a84c470",
  "./qr-damage.js": "64539d114fc7d1603c68a50a34161556631a0a79a1cd7bd60bbee44c738aa5f9",
  "./qr-geometry.js": "d62bc0b1288c418e804a269c708fc3be65f2f47621847b7631108e6e9692f1a6",
  "./qr-recovery.js": "02fe70bb3354932c42e59b9ad15aea95382ddbde349e65bc1a9acde3c2887a01",
  "./qr-signal.js": "d4ec9bea5c9f87f32b7081e03a7a96670689ca3e829b0ad015480a1f17b1db6b",
  "./scan-policy.js": "071707b6b9a4331799d71623076ed89228524e9da23fce1853bc7ccac0a21aa4",
  "./scanner-worker.js": "4f42b587edadd5d489eb41a46433ddcc258260ece393a902dd0ab25263a9b930",
  "./sdk/capture-tools.js": "3e25e94a5075e7f0fa477ecb701e2c8e0da2bd92e0fb1358c2dbeb3b88a0db31",
  "./sdk/controls.css": "e58da1d6706886b355f9b9d1aad48eb96e4b16cf74a4e1e9e9156b3633cd793b",
  "./sdk/controls.js": "167e43af54cc3366b74ef085b035b5ead7eeb9178fb107ff4d9724d6e79cabcf",
  "./sdk/scanner.js": "89a37478f6c8eb545187dbeafcc478401501e5d11c2c5594e93e8ea7c2587645",
  "./styles.css": "3d4c5e0953cab91d58edc4decd00b81ce50fff20fd99f77aa2f2cea7397d52ad",
  "./vendor/PUBLIC-SANS-LICENSE.txt": "705a497c781f6463ff819abb513bb495f3fb05256f1d20321e3275813c0bafa5",
  "./vendor/THIRD-PARTY.txt": "d75a933701c9c8feebe8d960659473d54aa564320ec4b45544a7d462abd91aa6",
  "./vendor/ZXING-CPP-LICENSE.txt": "c6596eb7be8581c18be736c846fb9173b69eccf6ef94c5135893ec56bd92ba08",
  "./vendor/ZXING-WASM-CPP-LICENSE.txt": "80caa1dd3fca8e626335ca3b936c97b71463241718f77d51589727a8cfd9b41b",
  "./vendor/ZXING-WASM-LICENSE.txt": "fb506e4ade12d7a9efa67c9d76a9a28c8e15d347ca49a69e48e29b40b34ad2ab",
  "./vendor/public-sans-latin.woff2": "5ed4d31c988e73b258894244f209069ebe77dc7e564861954b21198b6de90d68",
  "./vendor/zbar/LICENSE.txt": "20c17d8b8c48a600800dfd14f95d5cb9ff47066a9641ddeab48dc54aec96e331",
  "./vendor/zbar/index.js": "31ba69c462230c7c7333e5eb75fb3d694b2c8b4ac8430dd7f9f74a62cf92160a",
  "./vendor/zbar/zbar.wasm": "438f95e4b5d122c4c2a8da2b72ad19faa4ba4e541f473dcae0371e4cfc8159ee",
  "./vendor/zxing-reader.js": "ffd72d59d54082194f7c086b384dcd930bdeb0c5b39fbb13779694e69bb0d344",
  "./vendor/zxing_reader.wasm": "5003fb4b88c4fbd1fd518a2fd8c8ad365c519e183a08c03a322dddfea3cea84e"
};
// END GENERATED OFFLINE MANIFEST
const CACHE_NAME = `${CACHE_PREFIX}${VERSION}:${MANIFEST_REVISION}`;
const HASH_BY_URL = new Map(CORE_PATHS.map(path => [new URL(path, SCOPE).href, CORE_HASHES[path]]));
const SHELL_URL = new URL("./index.html", SCOPE).href;

async function matchesRelease(url, response) {
  if (!response?.ok || response.status === 206 || response.type === "opaque") return false;
  const bytes = await response.arrayBuffer();
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  const hex = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
  return HASH_BY_URL.get(url) === hex;
}

class ReleaseMismatch extends Error {}

async function fetchVerified(url) {
  const response = await fetch(new Request(url, { cache: "reload" }));
  if (!await matchesRelease(url, response.clone())) throw new ReleaseMismatch("Offline files differ from this app version.");
  return response;
}

async function isOfflineReady() {
  const cache = await caches.open(CACHE_NAME);
  const checks = await Promise.all(Array.from(HASH_BY_URL.keys(), async url => matchesRelease(url, await cache.match(url))));
  return checks.every(Boolean);
}

async function downloadRelease() {
  const urls = [...HASH_BY_URL.keys()];
  // Network and integrity failures leave the entire existing cache untouched.
  const responses = await Promise.all(urls.map(fetchVerified));
  const cache = await caches.open(CACHE_NAME);
  for (const [i, url] of urls.entries()) await cache.put(url, responses[i]);
  if (!await isOfflineReady()) throw new Error("Offline app download is incomplete.");
}

self.addEventListener("install", event => {
  // An existing app keeps its current version until the user accepts the update.
  event.waitUntil(downloadRelease());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    if (!await isOfflineReady()) throw new Error("Offline app download is incomplete.");
    const names = await caches.keys();
    await Promise.all(names
      .filter(name => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME)
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener("message", event => {
  if (event.data?.type === "OFFLINE_STATUS") {
    event.waitUntil((async () => {
      let ready = false;
      try { ready = await isOfflineReady(); } catch { /* Storage may be unavailable. */ }
      event.ports?.[0]?.postMessage({ ready, version: VERSION, features: FEATURES });
    })());
  } else if (event.data?.type === "REPAIR_OFFLINE") {
    event.waitUntil((async () => {
      let ready = false;
      let error;
      try {
        await downloadRelease();
        ready = true;
      } catch (cause) {
        try { ready = await isOfflineReady(); } catch { /* Storage may be unavailable. */ }
        error = cause instanceof ReleaseMismatch
          ? "The offline files differ from this app version. Check for an app update."
          : "Could not save all offline files. Connect to the internet, check available storage and try again.";
      }
      event.ports?.[0]?.postMessage({ ready, version: VERSION, features: FEATURES, ...(error ? { error } : {}) });
    })());
  } else if (event.data?.type === "ACTIVATE_UPDATE") {
    event.waitUntil(self.skipWaiting());
  }
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== SCOPE.origin) return;
  if (!url.pathname.startsWith(SCOPE.pathname)) return;
  // The API is never part of this offline cache, including when served at root.
  if (url.pathname.includes("/v1/") || url.pathname.endsWith("/v1")) return;
  url.search = "";
  url.hash = "";

  const key = request.mode === "navigate" && url.href === SCOPE.href ? SHELL_URL : url.href;
  if (!HASH_BY_URL.has(key)) return;
  event.respondWith((async () => {
    let cache;
    try {
      cache = await caches.open(CACHE_NAME);
      const saved = await cache.match(key);
      if (saved && await matchesRelease(key, saved.clone())) return saved;
    } catch { /* An unreadable cache entry can still be recovered from the network. */ }
    try {
      const response = await fetchVerified(key);
      // The verified response is usable even when storage is full.
      try { await cache?.put(key, response.clone()); } catch { /* A later repair can retry. */ }
      return response;
    } catch {
      return new Response("This file is unavailable for the installed app version. Reconnect and check for an update.", {
        status: 503, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" }
      });
    }
  })());
});
