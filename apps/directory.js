const entries = [...document.querySelectorAll("article")],
  picker = document.querySelector("#switcher");
const buttons = entries.map((e, i) => {
  const b = document.createElement("button");
  b.dataset.index = "0" + (i + 1);
  b.textContent = e.querySelector("h2").textContent;
  b.style.setProperty("--a", e.style.getPropertyValue("--a"));
  b.onclick = () => {
    location.hash = e.querySelector("canvas").dataset.kind;
  };
  picker.append(b);
  return b;
});
function show() {
  const i = Math.max(
    0,
    entries.findIndex(
      (x) => x.querySelector("canvas").dataset.kind === location.hash.slice(1),
    ),
  );
  entries.forEach((e, k) => {
    e.hidden = k !== i;
    buttons[k].setAttribute("aria-pressed", i === k);
  });
  const active = entries[i],
    c = active.querySelector("canvas");
  paint(c, c.dataset.kind, active.style.getPropertyValue("--a").trim());
}
window.addEventListener("hashchange", show);
picker.addEventListener("keydown", (e) => {
  const index = buttons.indexOf(e.target);
  if (
    !["ArrowDown", "ArrowRight", "ArrowUp", "ArrowLeft"].includes(e.key) ||
    index === -1
  )
    return;
  e.preventDefault();
  const b =
    buttons[
      (index + (["ArrowDown", "ArrowRight"].includes(e.key) ? 1 : 7)) % 8
    ];
  b.focus();
  b.click();
});
show();
