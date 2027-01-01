"use strict";
// A closed lab. All hosts and responses are fictional and held in this tab.
// Command dispatch reads the result synchronously. Allocate the session only
// when a network command is used, then keep its lease and DNS cache in memory.
window.networkShell = (cmd, args) => {
  if (!["netlab","hostname","ip","route","ipconfig","ifconfig","arp","netstat",
        "ping","nslookup","traceroute","tracert","dig"].includes(cmd)) return false;
  window.networkShell = createNetworkSession();
  return window.networkShell(cmd, args);
};
function createNetworkSession() {
  const gateway="192.0.2.1", address="192.0.2.24", server="198.51.100.17";
  let lease=true,stale=true;
  const hosts=new Map([["portal.test",server],["gateway.test",gateway],["localhost","127.0.0.1"],["dns.test","192.0.2.53"],["pit.test","198.51.100.44"]]);
  const choices=new Set([...hosts.values(),address]);
  const help=[
    "Ticket · portal.test stopped working after a migration.",
    "ipconfig /all  ·  inspect the adapter",
    "ping 198.51.100.17  ·  try the new server by IP",
    "ping portal.test  ·  compare with the name",
    "nslookup portal.test  ·  ask DNS directly",
    "ipconfig /displaydns  ·  inspect the local cache",
    "ipconfig /flushdns  ·  clear it, then retry ping",
    "tracert pit.test  ·  follow a route",
    "Also try ifconfig, ip addr, ip route, arp -a, hostname, netstat, ipconfig /release, ipconfig /renew or netlab reset."
  ].join("\n");
  return (cmd,args)=>{
    const key=args.join(" ");
    const emit=s=>{write("Network lab · simulated\n"+s);return true};
    if(cmd==="netlab"){
      if(key==="reset"){lease=true;stale=true}
      return emit(help);
    }
    if(cmd==="hostname")return emit("vp-laptop");
    if(cmd==="ip"&&key==="route"||cmd==="route"&&key==="print")
      return emit(lease?"default via "+gateway+" dev eth0\n192.0.2.0/24 dev eth0 src "+address:"No default route.");
    if(cmd==="ipconfig"||cmd==="ifconfig"||cmd==="ip"&&["a","addr","address"].includes(key)){
      if(cmd==="ipconfig"){
        if(key==="/release"){lease=false;return emit("Lease released. Run ipconfig /renew to reconnect.")}
        if(key==="/renew")lease=true;
        else if(key==="/flushdns"){stale=false;return emit("Cache cleared. Try ping portal.test again.")}
        else if(key==="/displaydns")return emit(stale?"portal.test  A  198.51.100.8  (cached)":"No stale records.");
        else if(key&&key!=="/all")return emit(help);
      }
      return emit(lease?"Ethernet · eth0\nIPv4  "+address+" /24\nMask  255.255.255.0\nGateway  "+gateway+"\nDNS  192.0.2.53"+(key==="/all"?"\nDHCP enabled · vp-laptop\nMAC  02:00:00:00:00:24":"")+"\nTry netlab for a DNS ticket.":"Ethernet · no IPv4 lease. Try ipconfig /renew.");
    }
    if(cmd==="arp")return emit(lease?"192.0.2.1   02:00:00:00:00:01   dynamic":"No neighbors.");
    if(cmd==="netstat")return emit(lease?"TCP  192.0.2.24:50311  198.51.100.44:443  ESTABLISHED":"No connections.");
    if(!["ping","nslookup","traceroute","tracert","dig"].includes(cmd))return false;
    if(!key)return emit("Try "+cmd+" portal.test or "+cmd+" pit.test");
    const lookup=cmd==="nslookup"||cmd==="dig";
    const ip=hosts.get(key)||(choices.has(key)?key:null);
    if(!ip)return emit("Outside the lab. Try portal.test, gateway.test or pit.test. No packets sent.");
    if(!lease&&(lookup||ip!=="127.0.0.1"))return emit("No network route. Try ipconfig /renew.");
    if(lookup)return emit("Resolver 192.0.2.53\n"+key+" → "+ip);
    if(stale&&key==="portal.test")return emit("198.51.100.8 · request timed out. Compare nslookup portal.test with ipconfig /displaydns.");
    const remote=ip.startsWith("198.");
    if(cmd!=="ping")return emit((remote?"1  "+gateway+"  1 ms\n2  203.0.113.1  5 ms\n3  ":"1  ")+ip+(remote?"  12 ms":"  <1 ms"));
    return emit("Reply from "+ip+" · 32 bytes · "+(remote?"12 ms":"<1 ms")+"\n4 sent · 4 received · 0% loss"+(key==="portal.test"?"\nTicket solved. A stale local record pointed to the retired server.":""));
  };
}
