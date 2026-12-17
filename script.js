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
    document.querySelector(".Cameraframe").classList.add("Captured");
    document.querySelector(".DressUp").classList.remove("Off");
    document.getElementById("SendBtn").hidden = false;
    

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
