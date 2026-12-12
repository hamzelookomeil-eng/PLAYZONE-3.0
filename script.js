(() => {
  const menu=document.getElementById("menuBtn"), side=document.getElementById("sidebar"), overlay=document.getElementById("overlay"), close=document.getElementById("closeBtn");
  const open=()=>{side.classList.add("open");overlay.classList.add("show");document.body.classList.add("menu-open");menu.setAttribute("aria-expanded","true");side.setAttribute("aria-hidden","false");close.focus();};
  const shut=()=>{side.classList.remove("open");overlay.classList.remove("show");document.body.classList.remove("menu-open");menu.setAttribute("aria-expanded","false");side.setAttribute("aria-hidden","true");};
  menu?.addEventListener("click",open);close?.addEventListener("click",shut);overlay?.addEventListener("click",shut);
  document.addEventListener("keydown",e=>{if(e.key==="Escape")shut();});
  side?.querySelectorAll("a").forEach(a=>a.addEventListener("click",shut));
  document.getElementById("saveName")?.addEventListener("click",()=>{const input=document.getElementById("playerName");const p=window.Playzone.updateName(input.value);input.value=p.name;});
})();