"use strict";
const field=id=>document.getElementById(id);
const area=field("area"),bodyField=field("noteBody"),to=field("to"),statusField=field("messageStatus");
if(location.hash==="#race")area.selectedIndex=2;
function update(){
  const recipient=area.selectedIndex===2?"theracedecoded@gmail.com":"vp376826@gmail.com";
  to.textContent=recipient;
  to.href="mailto:"+recipient;statusField.textContent="";
}
area.onchange=update;update();
function draft(){
  const message=bodyField.value.trim();
  if(!message){statusField.textContent="Write a short message first.";bodyField.focus();return}
  return {subject:area.value+" · "+field("kind").value,message};
}
field("note").onsubmit=e=>{
  e.preventDefault();
  const d=draft();if(!d)return;
  statusField.textContent="If your email app did not open, copy the feedback and email it directly.";
  location.href=to.href+"?subject="+encodeURIComponent(d.subject)+"&body="+encodeURIComponent(d.message);
};
field("copy").onclick=async()=>{
  const d=draft();if(!d)return;
  try{await navigator.clipboard.writeText(d.subject+"\n\n"+d.message);statusField.textContent="Copied. Paste into your email app to send."}
  catch{bodyField.select();statusField.textContent="Your message is selected. Copy it manually."}
};
