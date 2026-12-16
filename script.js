const webcamVideo = document.getElementById("webcamVideo");
let stream = null;
        
        navigator.mediaDevices.getUserMedia({video: true}).then((s) => {
            stream = s;
            webcamVideo.srcObject = s;
        }).catch((error) => {console.error(error);})

CameraBtn.addEventListener("click", () => {

    const canvas = document.createElement("canvas");
    const W = webcamVideo.videoWidth, H = webcamVideo.videoHeight;
    /*Circle Faces*/
    const r = H * 0.35;
    const rect = webcamVideo.getBoundingClientRect();
    const scale = Math.max(rect.width / W, rect.height / H) || 1;
    const cx = W * 0.5, cy = Math.min(H * 0.4 + 25 / scale, H - r);
    canvas.width = r * 2;
    canvas.height = r * 2;
    const ctx = canvas.getContext("2d");
    ctx.beginPath();
    ctx.arc(r, r, r, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(webcamVideo, cx - r, cy - r, r * 2, r * 2, 0, 0, r * 2, r * 2);
    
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
