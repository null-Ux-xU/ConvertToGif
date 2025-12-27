import GIF from "https://cdn.jsdelivr.net/npm/gif.js.optimized@1.0.1/+esm";

const fileInput = document.getElementById("fileInput");
const preview = document.getElementById("preview");
const downloadLink = document.getElementById("downloadLink");
const dropArea = document.getElementById("dropArea");

function handleFiles(files) {
    if (files.length === 0) return;

    const file = files[0];

    const lastDotIndex = file.name.lastIndexOf('.');
    const fileNameWithoutExt = lastDotIndex !== -1 
        ? file.name.substring(0, lastDotIndex) 
        : file.name;

    const reader = new FileReader();
    reader.onload = e => {
        const img = new Image();
        img.onload = () => {
            const width = Math.floor(img.naturalWidth);
            const height = Math.floor(img.naturalHeight);
            if (width === 0 || height === 0) {
                console.error("画像のサイズを正しく取得できませんでした。");
                return;
            }
            preview.innerHTML = "GIFを生成中...（数秒かかります）";
            createGif(img, width, height, fileNameWithoutExt);
            preview.appendChild(img);
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
}

async function createGif(imgElement,width, height, baseFileName) {
    
    const response = await fetch("https://cdn.jsdelivr.net/npm/gif.js.optimized@1.0.1/dist/gif.worker.js");
    const blob = await response.blob();
    const workerBlobUrl = URL.createObjectURL(blob);

    const canvas = document.createElement("canvas");
    canvas.width = imgElement.naturalWidth;
    canvas.height = imgElement.naturalHeight;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });

    const gif = new GIF({
        workers: 2,
        quality: 10,
        workerScript: workerBlobUrl,
        repeat: 1,
        width,
        height
    });

    // 8フレーム作成
    for (let i = 0; i < 8; i++) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(imgElement, 0, 0);
        gif.addFrame(ctx, { copy: true, delay: 150 });
    }

    gif.on("finished", blob => {
        const url = URL.createObjectURL(blob);
        
        // --- プレビュー表示の更新 ---
        preview.innerHTML = "<h3>生成されたGIFプレビュー</h3>";
        const resultImg = new Image();
        resultImg.src = url;
        preview.appendChild(resultImg);
        // ---------------------------

        downloadLink.href = url;
        downloadLink.download = `${baseFileName}.gif`;
        downloadLink.textContent = "このGIFをダウンロードする";
        
        URL.revokeObjectURL(workerBlobUrl);
    });

    gif.render();
}

// ファイル選択時
fileInput.addEventListener("change", (e) => {
    handleFiles(e.target.files);
});

// ドラッグ＆ドロップ
dropArea.addEventListener("dragover", (e) => {
    e.preventDefault();
    dropArea.classList.add("dragover");
});

dropArea.addEventListener("dragleave", () => {
    dropArea.classList.remove("dragover");
});

dropArea.addEventListener("drop", (e) => {
    e.preventDefault();
    dropArea.classList.remove("dragover");
    handleFiles(e.dataTransfer.files);
});
