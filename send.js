/*Send Button*/
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
    getFirestore, collection, addDoc, serverTimestamp,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const btn = document.getElementById("SendBtn");
const msg = document.getElementById("SendMsg");
const db = getFirestore(initializeApp(firebaseConfig));
const floorSheet = document.getElementById("FloorSheet");
const floorBackdrop = document.getElementById("FloorBackdrop");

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

/*Floor sheet: opens on Send for pirates, picking a floor sends the character there*/
function openFloorSheet() {
    floorSheet.classList.add("Open");
    floorBackdrop.classList.add("Open");
    floorSheet.setAttribute("aria-hidden", "false");
}
function closeFloorSheet() {
    floorSheet.classList.remove("Open");
    floorBackdrop.classList.remove("Open");
    floorSheet.setAttribute("aria-hidden", "true");
}
function cancelSend() {
    closeFloorSheet();
    btn.disabled = false;
    msg.textContent = "";
}
floorBackdrop.addEventListener("click", cancelSend);
document.getElementById("FloorClose").addEventListener("click", cancelSend);
addEventListener("keydown", (e) => { if (e.key === "Escape" && floorSheet.classList.contains("Open")) cancelSend(); });

/*Birds only live on the first floor, so they skip the floor sheet*/
async function sendCharacter(floor) {
    const photo = document.querySelector("canvas.Photo");
    closeFloorSheet();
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
    } catch (error) {
        console.error(error);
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
    else openFloorSheet();
});

document.querySelectorAll("#FloorSheet .SheetOpt").forEach((b) => b.addEventListener("click", () => sendCharacter(b.dataset.floor)));
