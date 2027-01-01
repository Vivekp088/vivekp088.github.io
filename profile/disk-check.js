// A fixed sample from the DeskChecks policy tests. No device access.
class DeskCheck extends HTMLElement {
  connectedCallback() {
    if (this.shadowRoot) return;
    const root = this.attachShadow({mode: "open"});
    root.innerHTML = `
      <style>
        :host{display:block;margin:0 0 18px;min-width:0}
        section{background:radial-gradient(ellipse at 10% 0%,#183844,transparent 70%),#0e1926;
          color:#f5f9ff;border:1px solid #ffffff29;border-radius:22px;box-shadow:0 8px 22px #0613261c,inset 0 1px #ffffff0d;
          padding:16px 18px;font:15px/1.5 system-ui,sans-serif;--signal:#84efd3}
        section.warn{--signal:#ffc08b}
        header,footer{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:4px 12px}
        strong{font-size:17px;letter-spacing:-.03em}
        output{color:var(--signal);font-weight:650}
        .track{position:relative;margin:22px 0 15px;height:22px;border-radius:5px;background:#35465a}
        .track:after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(to right,transparent 0 calc(5% - 3px),#101e2b calc(5% - 3px) 5%)}
        .free{display:block;background:linear-gradient(100deg,#36bcb4,#abffe8);width:15%;height:100%;border-radius:5px 0 0 5px}
        i{position:absolute;left:15%;top:-6px;bottom:-6px;width:2px;background:var(--signal);box-shadow:0 0 9px var(--signal);z-index:1}
        i:before{content:"";display:block;width:8px;height:8px;transform:translate(-3px,-3px) rotate(45deg);background:inherit}
        footer{color:#d0dce8;font-size:14px}
        label{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:8px}
        input{margin:0;accent-color:var(--signal);min-width:90px;width:40%;flex:1;height:44px;cursor:pointer}
        input:focus-visible{outline:2px solid white;outline-offset:2px}
        @media(prefers-reduced-motion:no-preference){
          .free{transform-origin:left;animation:fill .65s ease-out}
          @keyframes fill{from{transform:scaleX(0)}}
          i{transition:left .14s ease-out}
        }
        @media print{:host{display:none}}
      </style>
      <section aria-label="Disk space example">
        <header><strong>Sample disk</strong><output for="limit" aria-live="polite"></output></header>
        <div class="track" aria-hidden="true"><b class="free"></b><i></i></div>
        <footer>15% free<span>85% used</span></footer>
        <label>Warn below <b>15%</b><input type="range" min="5" max="30" step="1" value="15" id="limit" aria-label="Warn below"></label>
      </section>`;
    const input = root.querySelector("input");
    const render = () => {
      const limit = input.valueAsNumber;
      const warn = limit > 15;
      root.querySelector("section").classList.toggle("warn", warn);
      root.querySelector("i").style.left = limit + "%";
      root.querySelector("label b").textContent = limit + "%";
      input.setAttribute("aria-valuetext", limit + " percent free");
      root.querySelector("output").textContent = warn ? "Review" : "OK";
    };
    input.addEventListener("input", render);
    render();
  }
}
customElements.define("desk-check", DeskCheck);
