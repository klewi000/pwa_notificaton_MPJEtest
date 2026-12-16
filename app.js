async function loadSpruch() {
    const data = await fetch("sprueche.json").then(r => r.json());
    const sprueche = data.sprueche;

    const random = sprueche[Math.floor(Math.random() * sprueche.length)];
    document.getElementById("spruchBox").innerText = random;
    return random;
}

document.getElementById("newSpruchBtn").addEventListener("click", loadSpruch);

async function initLocalNotification() {
    const permission = await Notification.requestPermission();
    if (permission !== "granted") return;

    const reg = await navigator.serviceWorker.register("sw.js");

    // iOS + Android: tägliche lokale Erinnerung aktivieren
    reg.active.postMessage({ action: "scheduleDaily" });
}

initLocalNotification();
