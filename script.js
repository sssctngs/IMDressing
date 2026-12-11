const webcamVideo = document.getElementById("webcamVideo");
        
        navigator.mediaDevices.getUserMedia({video: true}).then((stream) => {
            webcamVideo.srcObject = stream;
        }).catch((error) => {console.error(error);})

CameraBtn.addEventListener("click", () => {

    const canvas = document.createElement("canvas");
    canvas.width = webcamVideo.videoWidth;
    canvas.height = webcamVideo.videoHeight;
    canvas.getContext("2d").drawImage(webcamVideo, 0, 0);
    
    // const link = document.createElement("a");
    // link.download = "photo.png";
    // link.href = canvas.toDataURL("image/png");
    // link.click();

    const ReplaceCam = document.getElementById("webcamVideo");
    const ReplaceBtn = document.getElementById("CameraBtn");
    ReplaceCam.replaceWith(canvas);
    ReplaceBtn.remove();
    

})
