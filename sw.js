// --- Caching und Installation ---

// Event-Listener für die Installation des Service Workers
self.addEventListener("install", event => {
    // Öffnet den Cache "v1" und fügt die kritischen Ressourcen hinzu (Caching-Strategie: Cache-first)
    event.waitUntil(
        caches.open("v1").then(cache => {
            return cache.addAll([
                "/",
                "/index.html",
                "/app.js",
                "/manifest.json",
                "/sprueche.json",
                "/icons/icon-192.png",
                "/icons/icon-512.png"
            ]);
        })
    );

    // Erzwingt die Aktivierung des neuen Service Workers sofort
    self.skipWaiting();
});

// Event-Listener für Fetch-Anfragen (Netzwerkanfragen)
self.addEventListener("fetch", event => {
    // Versucht, die angeforderte Ressource zuerst aus dem Cache zu holen
    event.respondWith(
        caches.match(event.request).then(response => {
            // Gibt die Ressource aus dem Cache zurück oder holt sie andernfalls aus dem Netzwerk
            return response || fetch(event.request);
        })
    );
});

// --- Tägliche Benachrichtigungsplanung ---

// Event-Listener für Nachrichten vom Haupt-Thread (z.B. von app.js)
self.addEventListener("message", event => {
    // Wenn die Aktion "scheduleDaily" empfangen wird, starte die tägliche Planung
    if (event.data.action === "scheduleDaily") {
        scheduleDailyNotification();
    }
});

/**
 * Plant eine sich wiederholende tägliche Benachrichtigung.
 * Die Planung basiert auf setTimeout und wird nach jeder Benachrichtigung neu gestartet.
 */
function scheduleDailyNotification() {
    const hour = 16;      // Stunde für die Benachrichtigung (hier: 7 Uhr morgens)
    const minute = 28;    // Minute für die Benachrichtigung

    function planNext() {
        const now = new Date();
        const next = new Date();

        // Setzt die Zielzeit auf heute 07:00:00
        next.setHours(hour, minute, 0, 0);

        // Falls die Zielzeit heute schon vorbei ist, setze sie auf morgen
        if (next <= now) next.setDate(next.getDate() + 1);

        // Berechnet die Millisekunden bis zur nächsten geplanten Zeit
        const ms = next - now;

        // Wartet die berechnete Zeit ab
        setTimeout(() => {
            // Zeigt die Benachrichtigung an
            self.registration.showNotification("Spruch des Tages", {
                body: "Tippe, um deinen Tagespruch zu sehen.",
                icon: "/icons/icon-192.png" // Stelle sicher, dass der Pfad stimmt
            });

            // Startet die Planung für den nächsten Tag (Endlosschleife)
            planNext();
        }, ms);
    }

    // Startet die initiale Planung
    planNext();
}