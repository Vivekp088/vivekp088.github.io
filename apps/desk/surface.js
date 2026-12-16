(() => {
  const lanes = ["New", "In progress", "Waiting", "Resolved"];
  function move(id, lane) {
    try {
      if (lane === "Resolved") {
        action = "close";
        form();
        $("#entry [name=id]").value = id;
        $("#entry [name=resolution]").focus();
        return;
      }
      commit([stamp("progress", { id, lane })]);
      $("#moveStatus").textContent = id + " moved to " + lane;
    } catch (e) {
      $("#moveStatus").textContent = e.message;
    }
  }
  function draw() {
    const tickets = model.report(current.state).tables.Tickets;
    $("#board").replaceChildren(
      ...lanes.map((lane) => {
        const col = element("article"),
          items = tickets.filter(
            (t) => (t.closed ? "Resolved" : t.lane || "New") === lane,
          );
        col.append(element("h2", lane + " · " + items.length));
        if (!items.length)
          col.append(
            element(
              "p",
              lane === "New"
                ? "Open a ticket or load the practice shift."
                : "No tickets",
            ),
          );
        col.ondragover = (e) => e.preventDefault();
        col.ondrop = (e) => {
          e.preventDefault();
          const id = e.dataTransfer.getData("application/x-shift");
          if (tickets.some((x) => x.id === id && !x.closed)) move(id, lane);
        };
        for (const r of items) {
          const card = element("section");
          card.append(
            element("small", r.id + " / " + r.priority),
            element("h3", r.subject),
            element("p", r.owner + " · " + r.sla),
          );
          if (!r.closed) {
            card.draggable = true;
            card.ondragstart = (e) =>
              e.dataTransfer.setData("application/x-shift", r.id);
            const sel = element("select");
            sel.setAttribute("aria-label", "Move " + r.id);
            for (const l of lanes) sel.add(new Option(l, l));
            sel.value = lane;
            sel.onchange = () => {
              const dest = sel.value;
              sel.value = lane;
              move(r.id, dest);
            };
            card.append(sel);
          } else card.append(element("p", r.resolution));
          col.append(card);
        }
        return col;
      }),
    );
  }
  $("#demoDesk").onclick = () => $("#example").click();
  $("#newWork").onclick = () => {
    action = current.state.people.some((x) => x.active) ? "ticket" : "join";
    form();
    $("#entry input").focus();
    if (action === "join") status("Add a staff member first.");
  };
  new MutationObserver(draw).observe($("#stats"), { childList: true });
  draw();
})();
