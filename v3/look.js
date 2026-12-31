"use strict";
(()=>{
  const key="vivekos.appearance",media=matchMedia("(prefers-color-scheme: light)");
  let mode="dark";
  function apply(value){
    mode=["light","dark","system"].includes(value)?value:"dark";
    document.documentElement.dataset.look=mode==="system"?(media.matches?"light":"dark"):mode;
    for(const el of document.querySelectorAll("[data-look]"))el.value=mode;
  }
  try{apply(localStorage.getItem(key))}catch{apply(mode)}
  window.applyLook=value=>{
    apply(value);
    try{localStorage.setItem(key,mode)}catch{}
  };
  window.appearancePicker=(select=document.createElement("select"))=>{
    select.dataset.look="";
    select.setAttribute("aria-label","Appearance");
    for(const name of ["Dark","Light","System"])select.add(new Option(name,name.toLowerCase()));
    select.value=mode;
    select.onchange=()=>window.applyLook(select.value);return select;
  };
  document.addEventListener("DOMContentLoaded",()=>document.querySelectorAll("select[data-look]").forEach(n=>window.appearancePicker(n)));
  window.addEventListener("storage",e=>{if(e.key===key)apply(e.newValue)});
  media.addEventListener("change",()=>apply(mode));
})();
