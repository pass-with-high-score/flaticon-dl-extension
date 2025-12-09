document.getElementById("download").addEventListener("click", async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: enhancedDownloadSVG
    });
});


function enhancedDownloadSVG() {
    try {
        const currentURL = window.location.href;

        // 1) Kiểm tra đúng trang icon
        if (!currentURL.includes("flaticon.com") || !currentURL.includes("_")) {
            alert("Bạn không đứng trong trang icon của Flaticon.");
            return;
        }

        // 2) Lấy filename trên URL
        const filename = currentURL.split("?")[0].split("/").pop();

        const parts = filename.split("_");
        if (parts.length < 2) {
            alert("Không tìm thấy ID icon.");
            return;
        }

        // Tên icon theo URL
        const nameFromURL = parts[0];
        const iconID = parts[1];

        // 3) Kiểm tra đăng nhập
        if (!document.querySelector("#gr_connected")) {
            alert("Bạn chưa đăng nhập Flaticon.");
            return;
        }

        // 4) Lấy tên icon từ phần title trong trang (UI đẹp hơn)
        let realName = nameFromURL;
        const h1 = document.querySelector("h1, h2");
        if (h1 && h1.textContent.trim().length > 0) {
            realName = h1.textContent.trim().replace(/\s+/g, "-").toLowerCase();
        }

        // 5) Call API lấy SVG
        const apiURL = `https://www.flaticon.com/editor/icon/svg/${iconID}?type=standard`;

        fetch(apiURL)
            .then(res => {
                if (!res.ok) throw new Error("Không lấy được file SVG.");
                return res.json();
            })
            .then(async (data) => {
                if (!data.url) {
                    alert("Flaticon không trả về SVG.");
                    return;
                }

                // Fetch SVG raw data
                const svgRes = await fetch(data.url);
                const svgText = await svgRes.text();

                // Convert thành file blob
                const blob = new Blob([svgText], { type: "image/svg+xml" });
                const blobURL = URL.createObjectURL(blob);

                // Force download
                const link = document.createElement("a");
                link.href = blobURL;
                link.download = `${realName}.svg`;
                document.body.appendChild(link);
                link.click();
                link.remove();

                // Cleanup
                URL.revokeObjectURL(blobURL);
            })
            .catch(() => alert("Không thể tải SVG."));


    } catch (err) {
        alert("Lỗi extension.");
    }
}
