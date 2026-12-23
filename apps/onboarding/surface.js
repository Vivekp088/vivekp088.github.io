(() => {
  const tips = [
    "Manager · Match the approved role, start date and request.",
    "Identity team · Check the unique user ID and standard account. Disable it on exit.",
    "Desktop support · Match the asset tag to the request. Collect it before closing an exit.",
    "Identity team · Confirm enrollment status without collecting codes. Revoke sessions on exit.",
    "Data owner · Compare group membership with the minimum access for the role. Remove old access on transfer.",
    "Service desk · Verify the starter can sign in and identify the receiving technician.",
  ];
  let gate;
  function draw() {
    const r = current.state.rows.find((x) => x.id === pick.value);
    gate = r && gates.find((g) => r[g] !== "pass");
    const passed = gates.filter((g) => r?.[g] === "pass").length;
    $("#progress").value = passed;
    $("#progress").setAttribute("aria-valuetext", passed + " of 6 checks passed");
    $("#stepTitle").textContent = !r
      ? "Prepare a new starter"
      : gate
        ? passed + " / 6 passed · " + labels[gate] + (r[gate] === "fail" ? " blocked" : " pending")
        : r.closed
          ? "Handed off"
          : "Ready to hand off";
    $("#stepHelp").textContent = !r
      ? "Create a practice request or open practice data below."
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
