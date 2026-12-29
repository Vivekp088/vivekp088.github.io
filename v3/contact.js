(() => {
  const flip = one("#flipCard");
  const copy = one("#copyEmail");
  const status = one("#cardStatus");
  const scan = one(".pass .scan");
  const front = one(".pass .identity");
  copy.hidden = flip.hidden = false;
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(address);
      status.textContent = "Email copied.";
    } catch {
      status.textContent = "Copy this address manually — " + address;
    }
  };
  async function contactQR() {
    if (!window.qrcode) {
      await new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.onload = resolve;
        script.onerror = reject;
        script.src = "/vendor/qrcode.js";
        document.head.append(script);
      });
    }
    const response = await fetch(one("#saveContact").href, {mode:"same-origin"});
    if (!response.ok) throw new Error("Missing vCard");
    const data = (await response.text()).trim().replace(/\r?\n/g, "\r\n") + "\r\n";
    if (!data.startsWith("BEGIN:VCARD\r\n") || !data.endsWith("END:VCARD\r\n")) throw new Error("Invalid vCard");
    const qr = window.qrcode(0, "M");
    qr.addData(data);
    qr.make();
    const image = scan.querySelector("img");
    image.src = qr.createDataURL(6, 24);
    await image.decode();
  }
  flip.onclick = async () => {
    if (flip.getAttribute("aria-busy") === "true") return;
    const back = scan.hidden;
    status.textContent = "";
    if (back && !scan.dataset.ready) {
      flip.setAttribute("aria-busy", "true");
      try {
        await contactQR();
        scan.dataset.ready = "true";
      } catch {
        status.textContent = "QR unavailable. Use Save contact to download the same details.";
        return;
      } finally {
        flip.removeAttribute("aria-busy");
      }
    }
    front.hidden = back;
    scan.hidden = !back;
    flip.setAttribute("aria-pressed", String(back));
    flip.textContent = back ? "Show details" : "Show QR";
  };
})();
