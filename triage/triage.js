const seen = new Set();
const meter = document.querySelector(".meter");
const reset = document.querySelector("button");
const choices = document.querySelectorAll("details");
function update() {
  meter.querySelector("progress").value = seen.size;
  meter.querySelector("output").textContent = seen.size + " of 3 tried";
}
for (const choice of choices) {
  choice.addEventListener("toggle", () => {
    if (!choice.open) return;
    seen.add(choice.closest("section").id);
    update();
  });
}
reset.addEventListener("click", () => {
  for (const choice of choices) choice.open = false;
  seen.clear();
  update();
  location.hash = "support";
  document.querySelector("summary").focus();
});
meter.hidden = reset.hidden = false;
