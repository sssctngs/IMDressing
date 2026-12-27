const webcamVideo = document.getElementById("webcamVideo");
let stream = null;
        
        navigator.mediaDevices.getUserMedia({
            video: { facingMode: "user", width: { ideal: 1920 }, height: { ideal: 1080 } }
        }).then((s) => {
            stream = s;
            webcamVideo.srcObject = s;
        }).catch((error) => {console.error(error);})

/*Zoom: slider, pinch and wheel all set one zoom; the photo crop follows the circle on screen*/
const Zoom = document.getElementById("Zoom");
const setZoom = (z) => {
    z = Math.min(3, Math.max(1, z));
    Zoom.value = z;
    webcamVideo.style.transform = "scaleX(-1) scale(" + z + ")";
};
Zoom.addEventListener("input", () => setZoom(+Zoom.value));

/*Two-finger pinch on the preview*/
const touches = new Map();
let pinch = null;
webcamVideo.addEventListener("pointerdown", (e) => {
    touches.set(e.pointerId, e);
    if (touches.size === 2) {
        const [a, b] = [...touches.values()];
        pinch = { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), z: +Zoom.value };
    }
});
webcamVideo.addEventListener("pointermove", (e) => {
    if (!touches.has(e.pointerId)) return;
    touches.set(e.pointerId, e);
    if (!pinch || touches.size < 2) return;
    const [a, b] = [...touches.values()];
    setZoom(pinch.z * Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) / pinch.d);
});
const endTouch = (e) => { touches.delete(e.pointerId); if (touches.size < 2) pinch = null; };
webcamVideo.addEventListener("pointerup", endTouch);
webcamVideo.addEventListener("pointercancel", endTouch);

/*Mouse wheel / trackpad over the preview*/
webcamVideo.addEventListener("wheel", (e) => {
    e.preventDefault();
    setZoom(+Zoom.value - Math.sign(e.deltaY) * 0.1);
}, { passive: false });

CameraBtn.addEventListener("click", () => {

    const W = webcamVideo.videoWidth, H = webcamVideo.videoHeight;
    if (!W || !H) return;   // camera not ready yet, nothing to crop

    /*The dashed circle IS the crop: map it back to video pixels (works at any box shape)*/
    const rect = webcamVideo.getBoundingClientRect();
    const guide = document.querySelector(".CamOverlay").getBoundingClientRect();
    const scale = Math.max(rect.width / W, rect.height / H);
    const offX = (W * scale - rect.width) / 2;
    const offY = (H * scale - rect.height) / 2;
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
    
    if (stream) stream.getTracks().forEach(track => track.stop());
    webcamVideo.replaceWith(canvas);
    document.querySelector(".CamOverlay").remove();
    document.getElementById("CameraBtn").remove();
    canvas.classList.add("Photo");
    canvas.style.aspectRatio = canvas.width + " / " + canvas.height;
    document.querySelector(".BirdFace").src = canvas.toDataURL("image/webp", 0.8);   /* head on the bird preview */
    document.querySelector(".Cameraframe").classList.add("Captured");
    document.querySelector(".DressUp").classList.remove("Off");
    document.getElementById("SendBtn").hidden = false;
    document.getElementById("ChangeBtn").hidden = false;
    

})

/*Add Clothes Here please(Put name as the files name)*/
const Clothes = [
    { part: "Shirt", items: ["Shirt/Shirt 1.png", "Shirt/Shirt 2.png"] },
    { part: "Leggings", items: ["Leg/Leg 1.png", "Leg/Leg 2.png"] },
    { part: "Shoes", items: ["Shoes/Shoes 1.png", "Shoes/Shoes 2.png"] },
];

/*Arrow Working*/
const Left = document.querySelectorAll(".Arrow.Left");
const Right = document.querySelectorAll(".Arrow.Right");

Clothes.forEach(({ part, items }, i) => {
    if (!items.length) return;
    const img = document.querySelector(".Layer." + part);
    let index = 0;
    const show = () => { img.src = items[index]; };
    show();
    Left[i].addEventListener("click", () => { index = (index - 1 + items.length) % items.length; show(); });
    Right[i].addEventListener("click", () => { index = (index + 1) % items.length; show(); });
});

/*Character type: Pirate uses the clothes above; Bird uses the two bird pictures*/
const DressUp = document.querySelector(".DressUp");
const Cameraframe = document.querySelector(".Cameraframe");
const TypeBtns = document.querySelectorAll(".SheetOpt");
const BirdLayer = document.querySelector(".BirdLayer");
const BirdImg = document.querySelector(".BirdImg");
const Birds = [
    { color: "orange", src: "Bird/Bird.png" },
    { color: "blue", src: "Bird/Bird 2.png" },
];
let birdIndex = 0;
Birds.forEach((b) => { new Image().src = b.src; });   /* have both ready before the arrow is tapped */

const showBird = (i) => {
    birdIndex = (i + Birds.length) % Birds.length;
    BirdImg.src = Birds[birdIndex].src;
    BirdImg.alt = "Bird (" + Birds[birdIndex].color + ")";
    BirdLayer.dataset.color = Birds[birdIndex].color;
};

const setType = (type) => {
    const bird = type === "bird";
    DressUp.classList.toggle("Bird", bird);
    Cameraframe.classList.toggle("Bird", bird);   /* hides the top photo circle */
    TypeBtns.forEach((b) => {
        const on = b.dataset.type === type;
        b.classList.toggle("On", on);
        b.setAttribute("aria-pressed", on);
    });
    Left[0].setAttribute("aria-label", bird ? "Previous bird" : "Previous shirt");
    Right[0].setAttribute("aria-label", bird ? "Next bird" : "Next shirt");
};

/*Change button opens the bottom sheet; picking an option switches type and closes it*/
const Sheet = document.getElementById("TypeSheet");
const SheetBackdrop = document.getElementById("SheetBackdrop");
const openSheet = () => {
    Sheet.classList.add("Open");
    SheetBackdrop.classList.add("Open");
    Sheet.setAttribute("aria-hidden", "false");
};
const closeSheet = () => {
    Sheet.classList.remove("Open");
    SheetBackdrop.classList.remove("Open");
    Sheet.setAttribute("aria-hidden", "true");
};
document.getElementById("ChangeBtn").addEventListener("click", openSheet);
document.getElementById("SheetClose").addEventListener("click", closeSheet);
SheetBackdrop.addEventListener("click", closeSheet);
addEventListener("keydown", (e) => { if (e.key === "Escape") closeSheet(); });

TypeBtns.forEach((b) => b.addEventListener("click", () => {
    setType(b.dataset.type);
    closeSheet();
}));

/*In bird mode the first arrow pair switches between the two bird pictures.*/
Left[0].addEventListener("click", () => {
    if (DressUp.classList.contains("Bird")) showBird(birdIndex - 1);
});
Right[0].addEventListener("click", () => {
    if (DressUp.classList.contains("Bird")) showBird(birdIndex + 1);
});
showBird(0);
