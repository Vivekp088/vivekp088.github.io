(() => {
  const paths = [
    ["essential", "/session"],
    ["analytics", "/pageview"],
    ["marketing", "/campaign"],
  ];
  const snapshot = choice => [
    "Choice · " + choice,
    ...paths.map(([category, path]) => (allow(category, choice) ? "ALLOW " : "BLOCK ") + path),
  ].join("\n");

  customElements.define("request-log", class extends HTMLElement {
    connectedCallback() {
      const now = element("pre");
      now.setAttribute("role", "status");
      now.setAttribute("aria-atomic", "true");
      const past = element("details");
      const heading = element("summary");
      const history = element("pre");
      const replay = element("small");
      past.append(heading, history);
      const update = () => {
        now.textContent = snapshot(current.state.choice);
        replay.textContent = "";
        const decisions = current.events.filter(e => e.action === "choose");
        const previous = decisions.slice(-31, -1).reverse();
        past.hidden = previous.length === 0;
        heading.textContent = "Earlier decisions · " + previous.length + (decisions.length > 31 ? " most recent" : "");
        history.textContent = previous.map(e =>
          new Date(e.at).toISOString() + "\n" + snapshot(e.data.choice)
        ).join("\n\n");
      };
      this.replaceChildren(
        element("small", "Simulation · No requests sent"),
        element("h2", "Current requests"),
        now,
        button("Replay page view", () => {
          update();
          replay.textContent = "Replayed at " + new Date().toLocaleTimeString();
        }),
        button("Export log", () => saveFile("requests.txt", [
          "SIMULATION · " + new Date().toISOString(), now.textContent,
          ...(past.hidden ? [] : [heading.textContent, history.textContent]),
        ].join("\n\n"))),
        replay,
        past,
      );
      this.refresh = update;
      update();
    }
  });
})();
