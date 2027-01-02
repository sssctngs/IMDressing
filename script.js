const webcamVideo = document.getElementById("webcamVideo");
const camOverlay = document.querySelector(".CamOverlay");
const cameraframe = document.querySelector(".Cameraframe");
const dressUp = document.querySelector(".DressUp");
const cameraBtn = document.getElementById("CameraBtn");
const changeBtn = document.getElementById("ChangeBtn");
const sendBtn = document.getElementById("SendBtn");
const birdLayer = document.querySelector(".BirdLayer");
const birdImg = document.querySelector(".BirdImg");
const birdFace = document.querySelector(".BirdFace");

let stream;
navigator.mediaDevices.getUserMedia({
    video: { facingMode: "user", width: { ideal: 1920 }, height: { ideal: 1080 } },
}).then((s) => {
    stream = s;
    webcamVideo.srcObject = s;
}).catch((error) => console.error(error));

/* Zoom: slider, pinch and wheel all set one zoom; the photo crop follows the circle on screen */
const zoom = document.getElementById("Zoom");
const setZoom = (z) => {
    z = Math.min(3, Math.max(1, z));
    zoom.value = z;
    webcamVideo.style.transform = "scaleX(-1) scale(" + z + ")";
};
zoom.addEventListener("input", () => setZoom(+zoom.value));

/* Two-finger pinch on the preview */
const touches = new Map();
let pinch = null;
webcamVideo.addEventListener("pointerdown", (e) => {
    touches.set(e.pointerId, e);
    if (touches.size === 2) {
        const [a, b] = [...touches.values()];
        pinch = { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), z: +zoom.value };
    }
});
webcamVideo.addEventListener("pointermove", (e) => {
    if (!touches.has(e.pointerId)) return;
    touches.set(e.pointerId, e);
    if (!pinch || touches.size < 2) return;
    const [a, b] = [...touches.values()];
    setZoom(pinch.z * Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) / pinch.d);
});
const endTouch = (e) => {
    touches.delete(e.pointerId);
    if (touches.size < 2) pinch = null;
};
webcamVideo.addEventListener("pointerup", endTouch);
webcamVideo.addEventListener("pointercancel", endTouch);

/* Mouse wheel / trackpad over the preview */
webcamVideo.addEventListener("wheel", (e) => {
    e.preventDefault();
    setZoom(+zoom.value - Math.sign(e.deltaY) * 0.1);
}, { passive: false });

cameraBtn.addEventListener("click", () => {
    const width = webcamVideo.videoWidth;
    const height = webcamVideo.videoHeight;
    if (!width || !height) return;   /* camera not ready yet, nothing to crop */

    /* The dashed circle is the crop: map it back to video pixels (works at any box shape) */
    const rect = webcamVideo.getBoundingClientRect();
    const guide = camOverlay.getBoundingClientRect();
    const scale = Math.max(rect.width / width, rect.height / height);
    const offX = (width * scale - rect.width) / 2;
    const offY = (height * scale - rect.height) / 2;
    const size = guide.width / scale;
    const cx = (offX + guide.left - rect.left + guide.width / 2) / scale;
    const cy = (offY + guide.top - rect.top + guide.height / 2) / scale;

    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = Math.round(size);
    const ctx = canvas.getContext("2d");
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
    ctx.clip();
    ctx.translate(size, 0);   /* flip the photo to match the mirrored preview */
    ctx.scale(-1, 1);
    ctx.drawImage(webcamVideo, cx - size / 2, cy - size / 2, size, size, 0, 0, canvas.width, canvas.height);

    if (stream) stream.getTracks().forEach((track) => track.stop());
    webcamVideo.replaceWith(canvas);
    camOverlay.remove();
    cameraBtn.remove();
    canvas.classList.add("Photo");
    canvas.style.aspectRatio = canvas.width + " / " + canvas.height;
    document.querySelector(".Outfit").appendChild(canvas);   /* face sits on the shirt neck like the big screen */
    birdFace.src = canvas.toDataURL("image/webp", 0.8);   /* head on the bird preview */
    cameraframe.classList.add("Captured");
    dressUp.classList.remove("Off");
    sendBtn.hidden = false;
    changeBtn.hidden = false;
    alignArrows();
});

/* Add clothes here (use the file names); P_B presets first, then P_G */
const Clothes = [
    { part: "Shirt", items: [
        "Shirt/P_B_shirt1.PNG",
        "Shirt/P_B_shirt2.PNG",
        "Shirt/P_G_Shirt1.PNG",
        "Shirt/P_G_shirt2.PNG",
    ] },
    { part: "Pants", items: [
        "Pants/P_B_pants1.PNG",
        "Pants/P_B_pants2.PNG",
        "Pants/P_G_pants1.PNG",
        "Pants/P_G_pants2.PNG",
    ] },
    { part: "Leg", items: [
        "Leg/P_B_Leg1.PNG",
        "Leg/P_B_leg2.PNG",
        "Leg/P_G_leg1.PNG",
        "Leg/P_G_leg2.PNG",
    ] },
];

/* Fetch and decode every outfit/bird image at startup so the first arrow tap is instant */
const warm = (src) => {
    const img = new Image();
    img.src = src;
    img.decode?.().catch(() => {});
};

const leftArrows = document.querySelectorAll(".Arrow.Left");
const rightArrows = document.querySelectorAll(".Arrow.Right");

Clothes.forEach(({ part, items }, i) => {
    items.forEach(warm);
    if (!items.length) return;
    const img = document.querySelector(".Layer." + part);
    let index = 0;
    const show = () => { img.src = items[index]; };
    const step = (delta) => {
        if (dressUp.classList.contains("Bird")) return;   /* bird arrows only switch birds */
        index = (index + delta + items.length) % items.length;
        show();
    };
    show();
    leftArrows[i].addEventListener("click", () => step(-1));
    rightArrows[i].addEventListener("click", () => step(1));
});

/* Character type: Pirate uses the clothes above; Bird uses the two bird pictures */
const Birds = [
    { color: "orange", src: "Bird/Bird.png" },
    { color: "blue", src: "Bird/Bird 2.png" },
];
let birdIndex = 0;
Birds.forEach((b) => warm(b.src));

const showBird = (i) => {
    birdIndex = (i + Birds.length) % Birds.length;
    birdImg.src = Birds[birdIndex].src;
    birdImg.alt = "Bird (" + Birds[birdIndex].color + ")";
    birdLayer.dataset.color = Birds[birdIndex].color;
};

const setType = (type) => {
    const isBird = type === "bird";
    dressUp.classList.toggle("Bird", isBird);
    cameraframe.classList.toggle("Bird", isBird);   /* hides the top photo circle */
    leftArrows[0].setAttribute("aria-label", isBird ? "Previous bird" : "Previous shirt");
    rightArrows[0].setAttribute("aria-label", isBird ? "Next bird" : "Next shirt");
    alignArrows();
};

/* Phone: centre each arrow on its garment for the actual screen size (wider phones cap the outfit width differently). */
const phoneLayout = matchMedia("(max-width: 600px), (max-aspect-ratio: 3/4)");
const garmentMid = [994.5, 1482, 1832.5];   /* garment centres in the 1600x2400 outfit art */
function alignArrows() {
    const outfit = document.querySelector(".Outfit");
    const boxes = document.querySelectorAll(".Arrows");
    if (!phoneLayout.matches || !outfit || getComputedStyle(outfit).display === "none") {
        boxes.forEach((box) => box.querySelectorAll(".Arrow").forEach((a) => a.style.removeProperty("--arrow-top")));
        return;
    }
    const o = outfit.getBoundingClientRect();
    boxes.forEach((box) => {
        const b = box.getBoundingClientRect();
        box.querySelectorAll(".Arrow").forEach((arrow, i) => {
            arrow.style.setProperty("--arrow-top", (o.top - b.top + garmentMid[i] / 2400 * o.height) + "px");
        });
    });
}
addEventListener("resize", alignArrows);
alignArrows();

/* Change opens the wooden button chooser: green = pirate, red = bird */
changeBtn.addEventListener("click", () => {
    window.Chooser.open({
        title: "Choose your character",
        green: { label: "Create a pirate", text: "Pirate", action: () => setType("pirate") },
        red: { label: "Create a bird", text: "Bird", action: () => setType("bird") },
    });
});

/* In bird mode the first arrow pair switches between the two bird pictures. */
leftArrows[0].addEventListener("click", () => {
    if (dressUp.classList.contains("Bird")) showBird(birdIndex - 1);
});
rightArrows[0].addEventListener("click", () => {
    if (dressUp.classList.contains("Bird")) showBird(birdIndex + 1);
});
showBird(0);
