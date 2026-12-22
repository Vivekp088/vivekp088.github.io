"use strict";
const $ = (id) => document.getElementById(id);
const steps = [
  ["Discover", "The client broadcasts before it has an address."],
  ["Offer", "The server proposes 10.20.0.21 with a /26 subnet mask."],
  ["Request", "The client selects the offered address and server."],
  ["ACK", "The lease is confirmed for 3,600 seconds."],
  ["A query", "The client asks for the IPv4 address of portal.example."],
  ["A response", "The resolver returns 192.0.2.80."],
  ["SYN", "The client opens a TCP connection with sequence 100."],
  ["SYN-ACK", "The server acknowledges 101 and sends sequence 800."],
  ["ACK", "The client acknowledges 801. No TLS exchange is shown."],
];
const result = {
  healthy: "All three exchanges completed. Application health is still unknown.",
  lease: "No offer appears. Check the VLAN and DHCP relay before testing DNS.",
  name: "The resolver returned NXDOMAIN. Verify the record and search suffix.",
  connect:
    "The SYN repeats. Compare the return path and service availability. The trace alone cannot prove filtering.",
};
function bytes() {
  return Uint8Array.from(atob(captures[$("fault").value]), (x) => x.charCodeAt(0));
}
function render() {
  const fault = $("fault").value,
    rows = AdvancedNet.parseCapture(bytes());
  $("frames").replaceChildren();
  $("feedback").textContent = "Compare this sequence with the working capture.";
  $("milestone").textContent = {
    lease: "After frame 1 · No offer follows the DHCP discovery.",
    name: "Frame 6 · DNS returned NXDOMAIN before any TCP connection.",
    connect: "Frame 8 · The SYN repeats without a visible reply.",
    healthy: "Frame 9 · TCP handshake complete. Application traffic is outside the capture."
  }[fault];
  let first;
  rows.forEach((r, i) => {
    const proto = i < 4 ? "DHCP" : i < 6 ? "DNS" : "TCP";
    if (!["All", proto].includes($("protocol").value)) return;
    const [label, note] =
      i === 5 && fault === "name"
        ? ["NXDOMAIN", "No address is returned for the requested name."]
        : i === 7 && fault === "connect"
          ? ["SYN retry", "Same ports and sequence one second later. No reply is visible."]
          : steps[i];
    const tr = $("frames").insertRow(),
      button = document.createElement("button");
    button.textContent = "#" + r.number;
    const elapsed = "+" + (r.time - rows[0].time).toFixed(3) + " s";
    button.setAttribute("aria-label", [
      "Frame " + r.number, elapsed, proto, label, r.source + " to " + r.destination, r.ports,
    ].join(", "));
    button.onclick = () => {
      $("detail").textContent =
        button.textContent + "  /  " + r.captured + " bytes · " + r.protocol + " · " + note;
    };
    first ??= button;
    tr.insertCell().append(button);
    for (const val of [elapsed, proto, r.source, r.destination, r.ports, label])
      tr.insertCell().textContent = val;
  });
  if (first) first.click();
  else $("detail").textContent = "No matching frames. Switch to All to see the earlier exchange.";
}
$("fault").onchange = () => {
  $("protocol").selectedIndex = 0;
  render();
};
$("protocol").onchange = render;
$("check").onclick = () => {
  $("feedback").textContent =
    $("guess").value === $("fault").value
      ? "Correct. " + result[$("fault").value]
      : "Try again. Did the client get a lease, resolve a name and receive a SYN-ACK?";
};
$("download").onclick = () => {
  const a = document.createElement("a");
  a.download = $("fault").value + ".pcap";
  a.href = URL.createObjectURL(new Blob([bytes()], { type: "application/vnd.tcpdump.pcap" }));
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
};
render();
