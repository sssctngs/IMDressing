/*Send Button*/
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
    getFirestore, collection, addDoc, serverTimestamp,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const btn = document.getElementById("SendBtn");
const msg = document.getElementById("SendMsg");
const db = getFirestore(initializeApp(firebaseConfig));

/*Compress Image*/
function faceDataUrl(photo) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 200;
    canvas.getContext("2d").drawImage(photo, 0, 0, 200, 200);
    const webp = canvas.toDataURL("image/webp", 0.8);
    return webp.startsWith("data:image/webp") ? webp : canvas.toDataURL("image/png");
}

/*Code for clothing presets*/
function preset(part) {
    const src = document.querySelector(".Layer." + part).getAttribute("src") || "";
    return (src.match(/(\d+)\.png$/) || [0, "1"])[1];
}

/*After a successful send the exit animation plays, finishing as the character leaves the box*/
const DROP_MS = 1100;   /* same length as .Figure.Sent animation (style.css) */
let sentTimer;
function sentCharacter() {
    /* the top photo goes down with the character (in bird mode it is hidden anyway) */
    const parts = [document.querySelector(".Figure"), document.querySelector(".Photo")].filter(Boolean);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        parts.forEach((el) => el.classList.add("Gone"));
        return;
    }
    parts.forEach((el) => {
        el.classList.remove("Sent", "Gone");
        void el.offsetWidth;
        el.classList.add("Sent");
    });
    clearTimeout(sentTimer);
    sentTimer = setTimeout(() => parts.forEach((el) => el.classList.add("Gone")), DROP_MS);
}

/*Birds only live on the first floor, so they skip the floor chooser*/
async function sendCharacter(floor) {
    const photo = document.querySelector("canvas.Photo");
    const frame = document.querySelector(".Cameraframe");
    frame.classList.add("Sending");   /* hide arrows/Change and let the drop leave its boxes */
    msg.textContent = "Sending...";
    const bird = document.querySelector(".DressUp").classList.contains("Bird");
    const character = bird
        ? {
            face: faceDataUrl(photo),
            type: "bird",
            color: document.querySelector(".BirdLayer").dataset.color,   /* orange = Bird.png, blue = Bird 2.png */
            floor: "first",
        }
        : {
            face: faceDataUrl(photo),
            type: "pirate",
            clothes: preset("Shirt"),
            leggings: preset("Leggings"),
            shoes: preset("Shoes"),
            floor,
        };
    try {
        await addDoc(collection(db, "characters"), {
            ...character,
            createdAt: serverTimestamp(),
        });
        btn.textContent = "Sent";
        msg.textContent = "Sent! Look at the big screen";
        sentCharacter();   /* character stretches, then drops out of view */
    } catch (error) {
        console.error(error);
        frame.classList.remove("Sending");   /* keep the controls if the send failed */
        msg.textContent = "Send failed: " + (error.code || error.message);
        btn.disabled = false;
    }
}

btn.addEventListener("click", () => {
    const photo = document.querySelector("canvas.Photo");
    if (!photo) {
        msg.textContent = "Take a photo first.";
        return;
    }
    btn.disabled = true;
    msg.textContent = "";
    if (document.querySelector(".DressUp").classList.contains("Bird")) sendCharacter("first");
    else window.Chooser.open({
        title: "Choose your floor",
        green: { label: "First floor", text: "First floor", action: () => sendCharacter("first") },
        red: { label: "Ground floor", text: "Ground floor", action: () => sendCharacter("ground") },
        onCancel: () => {
            btn.disabled = false;
            msg.textContent = "";
        },
    });
});
