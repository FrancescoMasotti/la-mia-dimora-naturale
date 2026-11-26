
const CACHE_NAME = "dimora-naturale-v1";

const APP_FILES = [
    "./",
    "./index.html",
    "./css/style.css",
    "./js/supabase-config.js",
    "./js/contenuti.js",
    "./js/app.js",
    "./manifest.json",
    "./assets/icons/icon-192.png",
    "./assets/icons/icon-512.png"
];

// Installazione e salvataggio dei file principali
self.addEventListener("install", event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(APP_FILES))
            .then(() => self.skipWaiting())
    );
});

// Attivazione e pulizia delle vecchie cache
self.addEventListener("activate", event => {
    event.waitUntil(
        caches.keys().then(keys =>
            Promise.all(
                keys
                    .filter(key => key !== CACHE_NAME)
                    .map(key => caches.delete(key))
            )
        ).then(() => self.clients.claim())
    );
});

// Gestione delle richieste
self.addEventListener("fetch", event => {
    const request = event.request;
    const url = new URL(request.url);

    // Non intercettare richieste diverse da GET
    if (request.method !== "GET") return;

    // Non memorizzare richieste a Supabase o ad altri domini
    if (url.origin !== self.location.origin) return;

    // Pagine: prova prima online, poi usa la copia salvata
    if (request.mode === "navigate") {
        event.respondWith(
            fetch(request).catch(async () => {
                return await caches.match("./index.html");
            })
        );
        return;
    }

    // File statici: usa la cache quando disponibili
    event.respondWith(
        caches.match(request).then(cached => {
            if (cached) return cached;

            return fetch(request).then(response => {
                if (response.ok) {
                    const copy = response.clone();

                    caches.open(CACHE_NAME).then(cache => {
                        cache.put(request, copy);
                    });
                }

                return response;
            });
        })
    );
});
