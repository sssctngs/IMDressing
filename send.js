/* Send button */
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
    getFirestore, collection, addDoc, serverTimestamp,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const sendBtn = document.getElementById("SendBtn");
const sendMsg = document.getElementById("SendMsg");
const db = getFirestore(initializeApp(firebaseConfig));

/* Compress the photo to a small square face image */
function faceDataUrl(photo) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 200;
    canvas.getContext("2d").drawImage(photo, 0, 0, 200, 200);
    const webp = canvas.toDataURL("image/webp", 0.8);
    return webp.startsWith("data:image/webp") ? webp : canvas.toDataURL("image/png");
}

/* Clothes code from the selected layer image: P_B_shirt1.PNG -> "PB1", P_G_leg2.PNG -> "PG2" */
function preset(part) {
    const src = document.querySelector(".Layer." + part).getAttribute("src") || "";
    const match = src.match(/P_([BG])_[^/]*?(\d)\.PNG$/i);
    return match ? "P" + match[1].toUpperCase() + match[2] : "PB1";
}

/* After a successful send: stretch, settle, then drop behind the Sent button and disappear.
   Always plays, even if the computer has "reduce animations" turned on. */
const EXIT_MS = 1100;   /* matches FigureSent in style.css */
let exitTimer;
function playExitAnimation() {
    const parts = [document.querySelector(".Figure")].filter(Boolean);   /* face canvas is inside the figure now */
    parts.forEach((el) => {
        el.classList.remove("Sent", "Gone");
        void el.offsetWidth;   /* restart the animation if it was already used */
        el.classList.add("Sent");
    });
    clearTimeout(exitTimer);
    exitTimer = setTimeout(() => parts.forEach((el) => el.classList.add("Gone")), EXIT_MS);
}

/* Birds always go to the first floor, so they skip the floor chooser */
async function sendCharacter(floor) {
    const photo = document.querySelector("canvas.Photo");
    const frame = document.querySelector(".Cameraframe");
    const isBird = document.querySelector(".DressUp").classList.contains("Bird");
    frame.classList.add("Sending");   /* hide editing controls and let the drop leave its boxes */
    sendMsg.textContent = "Sending...";

    const character = isBird
        ? {
            face: faceDataUrl(photo),
            type: "bird",
            color: document.querySelector(".BirdLayer").dataset.color,   /* orange = Bird.png, blue = Bird 2.png */
            floor: "first",
        }
        : {
            face: faceDataUrl(photo),
            type: "pirate",
            clothes: preset("Shirt"),       /* kept field names for existing Firestore rules */
            leggings: preset("Pants"),
            shoes: preset("Leg"),
            floor,
        };

    try {
        await addDoc(collection(db, "characters"), {
            ...character,
            createdAt: serverTimestamp(),
        });
        sendBtn.textContent = "Sent";
        sendMsg.textContent = "Sent! Look at the big screen";
        playExitAnimation();
    } catch (error) {
        console.error(error);
        frame.classList.remove("Sending");   /* keep the controls if the send failed */
        sendMsg.textContent = "Send failed: " + (error.code || error.message);
        sendBtn.disabled = false;
    }
}

sendBtn.addEventListener("click", () => {
    const photo = document.querySelector("canvas.Photo");
    if (!photo) {
        sendMsg.textContent = "Take a photo first.";
        return;
    }
    sendBtn.disabled = true;
    sendMsg.textContent = "";
    if (document.querySelector(".DressUp").classList.contains("Bird")) {
        sendCharacter("first");
    } else {
        window.Chooser.open({
            title: "Choose your floor",
            green: { label: "First floor", text: "First floor", action: () => sendCharacter("first") },
            red: { label: "Ground floor", text: "Ground floor", action: () => sendCharacter("ground") },
            onCancel: () => {
                sendBtn.disabled = false;
                sendMsg.textContent = "";
            },
        });
    }
});
