(()=>{"use strict";
const reading=document.getElementById("reading"),listening=document.getElementById("listening");
if(!reading||!listening||document.querySelector("[id^=mentivoExternalMockLibrary-]"))return;
const papers={
reading:[
["Reading Mock 01","The wandering pole","https://www.faustacademy.com/pruefungsmaterial/ielts-academic-reading-01"],
["Reading Mock 02","Making the most of renewable electricity","https://www.faustacademy.com/pruefungsmaterial/ielts-academic-reading-02"],
["Reading Mock 03","The long journey of a tunnel boring machine","https://www.faustacademy.com/pruefungsmaterial/ielts-academic-reading-03"],
["Reading Mock 04","Selling off the state's old equipment","https://www.faustacademy.com/pruefungsmaterial/ielts-academic-reading-04"],
["Reading Mock 05","Listening to the young","https://www.faustacademy.com/pruefungsmaterial/ielts-academic-reading-05"],
["Reading Mock 06","The medieval disputation","https://www.faustacademy.com/pruefungsmaterial/ielts-academic-reading-06"],
["Reading Mock 07","The cables beneath the waves","https://www.faustacademy.com/pruefungsmaterial/ielts-academic-reading-07"]
],
listening:[
["Listening Mock 01","Phone call to Brightwater Social Club","https://www.faustacademy.com/pruefungsmaterial/ielts-academic-listening-01"],
["Listening Mock 02","Brackenfield Science Centre","https://www.faustacademy.com/pruefungsmaterial/ielts-academic-listening-02"],
["Listening Mock 03","Hollins Hill Observatory","https://www.faustacademy.com/pruefungsmaterial/ielts-academic-listening-03"],
["Listening Mock 04","A phone call to a print shop","https://www.faustacademy.com/pruefungsmaterial/ielts-academic-listening-04"],
["Listening Mock 05","An evening history course","https://www.faustacademy.com/pruefungsmaterial/ielts-academic-listening-05"],
["Listening Mock 06","Saltmere Marshes Guided Walks","https://www.faustacademy.com/pruefungsmaterial/ielts-academic-listening-06"],
["Listening Mock 07","Booking a sauna cruise","https://www.faustacademy.com/pruefungsmaterial/ielts-academic-listening-07"]
]};
const extras={reading:[["Official sample test","British Council · full 3-passage sample","https://takeielts.britishcouncil.org/prepare/ielts-free-practice-mock-tests/academic/reading"],["Official task bank","British Council · 10+ question formats","https://takeielts.britishcouncil.org/prepare/ielts-free-practice-mock-tests/academic/reading"],["IELTS Ready library","40+ tests · access may require booking","https://takeielts.britishcouncil.org/prepare/ielts-free-practice-mock-tests/academic"]],listening:[["Official sample test","British Council · full 4-part sample","https://takeielts.britishcouncil.org/prepare/ielts-free-practice-mock-tests/academic/listening"],["Official task bank","British Council · audio task samples","https://takeielts.britishcouncil.org/prepare/ielts-free-practice-mock-tests/academic/listening"],["IELTS Ready library","40+ tests · access may require booking","https://takeielts.britishcouncil.org/prepare/ielts-free-practice-mock-tests/academic"]]};\nconst style=document.createElement("style");
style.textContent=`
[id^="mentivoExternalMockLibrary-"]{margin:20px 0 26px;padding:22px;border:1px solid #e5e8f2;border-radius:20px;background:linear-gradient(135deg,#fff,#f7f8ff);box-shadow:0 10px 28px #20264b0a;color:#1b2340}
[id^="mentivoExternalMockLibrary-"] *{box-sizing:border-box}
[id^="mentivoExternalMockLibrary-"] .eml-head{display:flex;justify-content:space-between;align-items:flex-start;gap:14px;flex-wrap:wrap}
[id^="mentivoExternalMockLibrary-"] .eml-eyebrow{font-size:10px;font-weight:900;letter-spacing:.16em;color:#6960c8}
[id^="mentivoExternalMockLibrary-"] h3{font-size:21px;margin:5px 0;color:#1c2541}
[id^="mentivoExternalMockLibrary-"] p{font-size:13px;color:#69738a;line-height:1.6;margin:6px 0 14px}
[id^="mentivoExternalMockLibrary-"] .eml-count{border-radius:999px;background:#eeefff;color:#554cba;padding:7px 11px;font-size:11px;font-weight:850;white-space:nowrap}
[id^="mentivoExternalMockLibrary-"] .eml-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px}
[id^="mentivoExternalMockLibrary-"] a{display:flex;flex-direction:column;gap:5px;min-height:82px;padding:13px 14px;border:1px solid #e8eaf3;border-radius:13px;background:#fff;color:#202945;text-decoration:none;transition:.18s}
[id^="mentivoExternalMockLibrary-"] a:hover{border-color:#aaa4f2;transform:translateY(-2px);box-shadow:0 8px 20px #554cba12}
[id^="mentivoExternalMockLibrary-"] a b{font-size:12px;color:#6159bf}
[id^="mentivoExternalMockLibrary-"] a span{font-size:13px;font-weight:750;line-height:1.4}
[id^="mentivoExternalMockLibrary-"] a small{font-size:11px;color:#7b8498;margin-top:auto}
[id^="mentivoExternalMockLibrary-"] .eml-foot{margin-top:13px;padding-top:11px;border-top:1px solid #e9ebf3;font-size:11px;color:#7b8498}
`;
document.head.append(style);
function build(skill){
const data=papers[skill],section=document.createElement("section");section.id="mentivoExternalMockLibrary-"+skill;section.dataset.skill=skill;
const isRead=skill==="reading";
section.innerHTML='<div class="eml-head"><div><span class="eml-eyebrow">EXTERNAL PRACTICE PAPERS · ACADEMIC</span><h3>'+(isRead?'Reading':'Listening')+' Full Mock Library</h3><p>'+(isRead?'7 complete 3-passage / 40-question practice papers plus official sample resources.':'7 complete 4-part / 40-question practice papers with audio plus official sample resources.')+' Material opens at its original provider; Mentivo does not copy or host the papers.</p></div><span class="eml-count">7 FULL PAPERS + OFFICIAL</span></div><div class="eml-grid"></div><div class="eml-foot">Faust Academy papers are independent IELTS-format practice, not official IELTS material. PDFs are free; answer keys may require payment or an account. British Council official sample resources are separate; its IELTS Ready library may require booking/access eligibility. Materials open at their source; no third-party content is copied into Mentivo.</div>';
const grid=section.querySelector(".eml-grid");
data.concat(extras[skill]).forEach(([name,desc,url],i)=>{const a=document.createElement("a");a.href=url;a.target="_blank";a.rel="noopener noreferrer";const b=document.createElement("b");b.textContent=i<data.length?name:"OFFICIAL · "+name;const s=document.createElement("span");s.textContent=desc;const sm=document.createElement("small");sm.textContent=i<data.length?(isRead?"Open Reading paper ↗":"Open Listening paper + audio ↗"):"Open source resource ↗";a.append(b,s,sm);grid.append(a)});
return section;
}
const readingAnchor=reading.querySelector(".mr-hero")||reading.querySelector(".section-head");
if(readingAnchor)readingAnchor.insertAdjacentElement("afterend",build("reading"));
else reading.prepend(build("reading"));
const listeningAnchor=listening.querySelector(".pod-levels")||listening.querySelector(".pod-hero");
if(listeningAnchor)listeningAnchor.insertAdjacentElement("beforebegin",build("listening"));
else listening.prepend(build("listening"));
})();