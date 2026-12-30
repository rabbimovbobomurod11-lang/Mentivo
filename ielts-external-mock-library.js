(()=>{"use strict";
const reading=document.getElementById("reading"),listening=document.getElementById("listening");
if(!reading||!listening||document.getElementById("mentivoNativeMockLibrary-reading"))return;
const style=document.createElement("style");
style.textContent=`
.mentivo-native-mock-library{margin:22px 0 28px;padding:24px;border:1px solid #e5e8f2;border-radius:22px;background:linear-gradient(145deg,#fff,#f7f8ff);box-shadow:0 12px 32px #20264b0b;color:#202945}
.mentivo-native-mock-library *{box-sizing:border-box}
.mentivo-native-mock-library .mnl-top{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap}
.mentivo-native-mock-library .mnl-kicker{font-size:10px;font-weight:900;letter-spacing:.16em;color:#6559c8}
.mentivo-native-mock-library h3{margin:6px 0;font-size:22px;color:#202945}
.mentivo-native-mock-library .mnl-desc{margin:7px 0 16px;color:#69738a;font-size:13px;line-height:1.6}
.mentivo-native-mock-library .mnl-count{padding:8px 12px;border-radius:999px;background:#eeefff;color:#554cba;font-size:11px;font-weight:900}
.mentivo-native-mock-library .mnl-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(155px,1fr));gap:10px}
.mentivo-native-mock-library .mnl-card{min-height:92px;padding:14px;border:1px solid #e6e9f2;border-radius:14px;background:#fff;display:flex;flex-direction:column;gap:7px}
.mentivo-native-mock-library .mnl-card b{font-size:13px;color:#293452}
.mentivo-native-mock-library .mnl-card small{margin-top:auto;color:#8a91a3;font-size:11px}
.mentivo-native-mock-library .mnl-card .mnl-state{font-size:10px;font-weight:850;color:#8a91a3}
.mentivo-native-mock-library .mnl-note{margin-top:15px;padding:12px 14px;border-radius:12px;background:#f2f4fb;color:#69738a;font-size:12px;line-height:1.55}
`;
document.head.append(style);
function panel(skill){
 const isReading=skill==="reading",section=document.createElement("section");
 section.className="mentivo-native-mock-library";section.id="mentivoNativeMockLibrary-"+skill;
 const title=isReading?"Academic Reading":"IELTS Listening";
 const desc=isReading?"3 passages · 40 questions · 60 minutes · all answers reviewed inside Mentivo.":"4 parts · 40 questions · 30 minutes · audio played once · all answers reviewed inside Mentivo.";
 section.innerHTML='<div class="mnl-top"><div><span class="mnl-kicker">MENTIVO MOCK TEST CENTRE</span><h3>'+title+' Mock Tests</h3><p class="mnl-desc">'+desc+'</p></div><span class="mnl-count">0 / 10 READY</span></div><div class="mnl-grid"></div><div class="mnl-note">These are Mentivo-native tests. No external websites or redirect links. Test papers and answer keys will appear here only after their reuse permissions and content have been verified.</div>';
 const grid=section.querySelector(".mnl-grid");
 for(let i=1;i<=10;i++){
  const card=document.createElement("div");card.className="mnl-card";
  const b=document.createElement("b");b.textContent=(isReading?"Reading":"Listening")+" Mock "+String(i).padStart(2,"0");
  const state=document.createElement("span");state.className="mnl-state";state.textContent="IN PREPARATION";
  const small=document.createElement("small");small.textContent=isReading?"3 passages · 40 questions":"4 parts · 40 questions";
  card.append(b,state,small);grid.append(card);
 }
 return section;
}
const ra=reading.querySelector(".mr-hero")||reading.querySelector(".section-head");
ra?ra.insertAdjacentElement("afterend",panel("reading")):reading.prepend(panel("reading"));
const la=listening.querySelector(".pod-levels")||listening.querySelector(".pod-hero")||listening.querySelector(".section-head");
la?la.insertAdjacentElement("beforebegin",panel("listening")):listening.prepend(panel("listening"));
})();