(() => {
  const tips = [
    "Confirm documented approval",
    "Verify the account for this role",
    "Match the asset tag to the ticket",
    "Verify MFA enrollment without collecting codes",
    "Confirm least privilege",
    "Confirm orientation and receiver",
  ];
  let gate;
  function draw() {
    const r = current.state.rows.find((x) => x.id === pick.value);
    gate = r && gates.find((g) => r[g] !== "pass");
    $("#progress").value = gates.filter((g) => r?.[g] === "pass").length;
    $("#stepTitle").textContent = !r
      ? "Prepare a new starter"
      : gate
        ? gates.indexOf(gate) + 1 + " / 6 · " + labels[gate]
        : r.closed
          ? "Handed off"
          : "Ready to hand off";
    $("#stepHelp").textContent = !r
      ? "Create a fictional request or open practice data below."
      : r.id +
        " · " +
        r.team +
        " · " +
        (gate
          ? tips[gates.indexOf(gate)]
          : r.closed
            ? "Export staff below."
            : "All checks passed.");
    $("#decisionForm").hidden = !gate;
    $("#startNew").hidden = !!gate;
    $("#startNew").textContent =
      r && !r.closed ? "Record handoff" : "Start a request";
    $("#startNew").onclick = () => {
      if (r && !r.closed) $("#closeTicket").click();
      else {
        action = "add";
        form();
        $("#entry input").focus();
      }
    };
  }
  $("#decisionForm").onsubmit = (e) => {
    e.preventDefault();
    try {
      const result = e.submitter.value;
      commit([
        stamp("gate", {
          id: pick.value,
          gate,
          result,
          actor: $("#tech").value,
          note: $("#proof").value,
        }),
      ]);
      $("#proof").value = "";
      $("#wizStatus").textContent =
        result === "pass"
          ? "Evidence recorded"
          : "Blocked. Verify and repeat this check.";
      draw();
    } catch (x) {
      $("#wizStatus").textContent = x.message;
    }
  };
  new MutationObserver(draw).observe(pick, { childList: true });
  pick.addEventListener("change", draw);
  draw();
})();
