(() => {
  customElements.define(
    "request-log",
    class extends HTMLElement {
      connectedCallback() {
        const log = element("pre"),
          rows = [],
          show = () => {
            const pref = current.state.choice;
            rows.unshift(
              "Choice · " +
                pref +
                "\n" +
                [
                  ["essential", "/session"],
                  ["analytics", "/pageview"],
                  ["marketing", "/campaign"],
                ]
                  .map(
                    ([key, path]) =>
                      (allow(key, pref) ? "ALLOW " : "BLOCK ") + path,
                  )
                  .join("\n"),
            );
            log.textContent = rows.slice(0, 30).join("\n\n");
            log.scrollTop = 0;
          };
        this.append(
          element("small", "Simulated browser · No traffic"),
          element("h2", "Request inspector"),
          log,
          button("Replay page view", show),
          button("Export log", () =>
            saveFile("requests.txt", rows.join("\n\n")),
          ),
        );
        let prev = current;
        new MutationObserver(() => {
          if (current !== prev) {
            prev = current;
            show();
          }
        }).observe($("#features"), { childList: true });
        show();
      }
    },
  );
})();
