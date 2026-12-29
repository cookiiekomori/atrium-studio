"use strict";
const safeInt=n=>Number.isSafeInteger(n)&&n>=0;
const e=(tag,cls="",value="")=>{const el=document.createElement(tag);if(cls)el.className=cls;if(value)el.textContent=value;return el};
async function monitoring(){
 const box=document.querySelector("[data-monitor]");if(!box)return;
 try{
  const response=await fetch(box.dataset.monitor,{cache:"no-store"});
  if(!response.ok)throw Error("monitor data unavailable");
  const data=await response.json();if(!Array.isArray(data.servers))return;
  const servers=data.servers.filter(s=>s&&typeof s.name==="string"&&s.name.trim()&&["online","offline","unknown"].includes(s.status));
  if(!servers.length)return;
  const counts=servers.filter(s=>s.status==="online"&&safeInt(s.players)&&safeInt(s.maxPlayers)&&s.players<=s.maxPlayers);
  if(counts.length){const total=counts.reduce((sum,s)=>sum+s.players,0),max=counts.reduce((sum,s)=>sum+s.maxPlayers,0);box.querySelector("[data-total]").textContent=String(total);box.querySelector("[data-meter]").style.width=max?Math.min(100,total/max*100)+"%":"0%";}
  const rows=box.querySelector("[data-monitor-rows]");rows.replaceChildren();
  const grid=document.querySelector("[data-server-grid]"),empty=document.querySelector("[data-server-empty]");
  if(grid&&empty){grid.hidden=false;empty.hidden=true;grid.replaceChildren()}
  for(const s of servers){const row=e("div","monitor-row"),dot=e("span","status-point "+s.status),label=e("span","",s.name),known=s.status==="online"&&safeInt(s.players)&&safeInt(s.maxPlayers)&&s.players<=s.maxPlayers;
    label.append(e("small","",known?s.players+" / "+s.maxPlayers+" игроков":s.status==="offline"?"Недоступен":"Нет данных"));row.append(dot,label);rows.append(row);
    if(grid){const card=e("article","panel server-card");card.append(e("span","badge "+s.status,s.status==="online"?"Доступен":s.status==="offline"?"Недоступен":"Нет данных"),e("h3","",s.name),e("p","",typeof s.mode==="string"?s.mode:"Игровой сервер ATRIUM"),e("p","server-population",known?s.players+" / "+s.maxPlayers+" игроков":"Онлайн не определён"));if(typeof s.address==="string"&&/^[a-zA-Z0-9.-]+(?::[0-9]{1,5})?$/.test(s.address)){const code=e("code","",s.address),copy=e("button","button neutral","Скопировать адрес");copy.type="button";copy.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(s.address);copy.textContent="Скопировано"}catch{copy.textContent="Выдели адрес вручную"}});card.append(code,copy)}grid.append(card)}
  }
  if(typeof data.updatedAt==="string"&&!Number.isNaN(Date.parse(data.updatedAt)))box.querySelector("[data-updated]").textContent="Обновлено: "+new Date(data.updatedAt).toLocaleString("ru-RU");
 }catch{/* Unknown data deliberately remains unknown, never fake numbers. */}
}
monitoring();
const tabs=[...document.querySelectorAll("[data-auth-tab]")];
for(const tab of tabs)tab.addEventListener("click",()=>{const registration=tab.dataset.authTab==="register";for(const t of tabs){const active=t===tab;t.classList.toggle("active",active);t.setAttribute("aria-pressed",String(active))}document.querySelector("#auth-title").textContent=registration?"Создать аккаунт":"Вход в аккаунт";document.querySelector("#auth-subtitle").textContent=registration?"Присоединяйся к сообществу ATRIUM.":"Твой профиль, история и возможности ATRIUM.";for(const field of document.querySelectorAll("[data-register-field]"))field.hidden=!registration;document.querySelector("#auth-submit").textContent=registration?"Зарегистрироваться":"Войти";document.querySelector(".forgot").hidden=registration});


// The portal is a Minecraft project of ATRIUM Studio; the footer identifies the studio.
const studioFooter=document.querySelector(".footer .brand");
const studioLink=[...document.querySelectorAll(".footer-links a")].find(a=>a.textContent.trim()==="ATRIUM Studio");
if(studioFooter){const subtitle=studioFooter.querySelector("small");if(subtitle)subtitle.textContent="STUDIO";studioFooter.setAttribute("aria-label","ATRIUM Studio");if(studioLink)studioFooter.href=studioLink.href;}
const studioCopyright=document.querySelector(".footer-inner > div:first-child > p");
if(studioCopyright)studioCopyright.textContent="© 2026 ATRIUM Studio. Все права защищены.";

const addressButton = document.querySelector("[data-copy-address]");
if (addressButton) {
  const address = document.getElementById("hypixel-address");
  const originalLabel = addressButton.textContent;
  let resetLabel;
  addressButton.hidden = false;
  addressButton.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(address.textContent.trim());
      addressButton.textContent = "Скопировано";
    } catch {
      const selection = window.getSelection();
      selection.selectAllChildren(address);
      addressButton.textContent = "Скопируй выделенный адрес";
    }
    clearTimeout(resetLabel);
    resetLabel = setTimeout(() => addressButton.textContent = originalLabel, 3000);
  });
}
