/* Mentivo Vocabulary Learning Hub — independent module */
(() => {
  const BANK = {
    A1: [
      ["achieve","erishmoq","I want to achieve my goal."],["advice","maslahat","Can you give me some advice?"],["arrive","yetib kelmoq","We arrived early."],["borrow","qarzga olmoq","May I borrow your pen?"],["choose","tanlamoq","Choose the correct answer."],["different","turli, boshqacha","We have different opinions."],["enough","yetarli","There is enough time."],["friendly","do‘stona","The staff were friendly."],["important","muhim","Education is important."],["learn","o‘rganmoq","I learn English every day."],["perhaps","balki","Perhaps she is busy."],["usually","odatda","I usually study in the evening."]
    ],
    A2: [
      ["appointment","uchrashuv, qabul vaqti","I have a doctor's appointment."],["avoid","chetlab o‘tmoq","Try to avoid mistakes."],["careful","ehtiyotkor","Be careful on the road."],["comfortable","qulay","This chair is comfortable."],["decision","qaror","It was a difficult decision."],["environment","atrof-muhit","We should protect the environment."],["experience","tajriba","It was a useful experience."],["improve","yaxshilamoq","Practice will improve your skills."],["instead","o‘rniga","We walked instead of driving."],["necessary","zarur","A passport is necessary."],["prefer","afzal ko‘rmoq","I prefer studying alone."],["recently"," yaqinda","I recently moved here."]
    ],
    B1: [
      ["accomplish","amalga oshirmoq","She accomplished everything on her list."],["approach","yondashuv","We need a different approach."],["challenge","qiyinchilik, sinov","Learning a language is a challenge."],["contribute","hissa qo‘shmoq","Everyone can contribute to the project."],["decrease","kamaymoq","The number began to decrease."],["effective","samarali","This is an effective method."],["establish","tashkil etmoq","They established a new company."],["impact","ta’sir","Technology has a major impact."],["maintain","saqlab turmoq","It is hard to maintain focus."],["occur","sodir bo‘lmoq","The problem may occur again."],["require","talab qilmoq","The job requires experience."],["significant","sezilarli, muhim","There was a significant change."]
    ],
    B2: [
      ["adequate","yetarli, munosib","The facilities are adequate."],["allocate","taqsimlamoq, ajratmoq","The council allocated more funding."],["consequence","oqibat","Every decision has a consequence."],["controversial","bahsli","It remains a controversial issue."],["derive","kelib chiqmoq, olmoq","The word derives from Latin."],["distinguish","farqlamoq","It is important to distinguish fact from opinion."],[" enhance","kuchaytirmoq, yaxshilamoq","Exercise can enhance well-being."],["implement","amalga oshirmoq","The policy was implemented last year."],["inevitable","muqarrar","Some changes are inevitable."],["perspective","nuqtayi nazar","Try to see another perspective."],["substantial","katta, salmoqli","The project requires substantial investment."],["sustainable","barqaror","We need sustainable solutions."]
    ],
    C1: [
      ["ambiguous","ikki xil talqin qilinadigan, noaniq","The instructions were deliberately ambiguous."],["compelling","ishonarli, kuchli","She presented a compelling argument."],["comprehensive","batafsil va qamrovli","The report provides a comprehensive overview."],["detrimental","zararli","A lack of sleep is detrimental to concentration."],["discrepancy","tafovut, nomuvofiqlik","There is a discrepancy between the figures."],["exacerbate","yanada kuchaytirmoq","The delay could exacerbate the problem."],["feasible","amalga oshirish mumkin bo‘lgan","The proposal is financially feasible."],["inherent","ajralmas, o‘ziga xos","There are inherent risks."],["notwithstanding","...ga qaramay","Notwithstanding these concerns, the plan continued."],["predominantly","asosan","The region is predominantly agricultural."],["prevalent","keng tarqalgan","The condition is prevalent among adults."],["scrutinise","sinchiklab tekshirmoq","Researchers scrutinised the evidence."]
    ],
    C2: [
      ["abstain","o‘zini tiyib turmoq","Several members abstained from voting."],["capricious","injiq, beqaror","The weather was capricious."],["ephemeral","qisqa muddatli","Fame can be ephemeral."],["equivocal","ikki ma’noli, noaniq","His response was equivocal."],["fastidious","o‘ta talabchan, sinchkov","She is fastidious about detail."],["idiosyncrasy","o‘ziga xos odat yoki xususiyat","That habit is one of his idiosyncrasies."],["intransigent","murosasiz","Negotiations stalled because of an intransigent position."],[" juxtapose","yonma-yon qo‘ymoq, qiyoslamoq","The author juxtaposes two contrasting ideas."],[" obfuscate","chalkashtirmoq, noaniqlashtirmoq","Technical language can obfuscate a simple point."],["ostensible","tashqi ko‘rinishda, go‘yoki","The ostensible reason was budgetary."],["perfunctory","yuzaki, shunchaki bajarilgan","He offered a perfunctory apology."],[" ubiquitous","hamma joyda uchraydigan","Smartphones are ubiquitous."]
    ]
  };
  window.MENTIVO_CEFR_BANK = BANK;
  const clean = s => String(s).replace(/^\s+|\s+$/g,"");
  const esc = s => String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const root = document.getElementById("vocab");
  if (!root || root.dataset.hubReady) return;
  root.dataset.hubReady = "1";
  const storeKey = "mentivo_vocab_hub_v1";
  const getState = () => { try { return JSON.parse(localStorage.getItem(storeKey)) || {known:[],saved:[],reviews:{}}; } catch (_) { return {known:[],saved:[],reviews:{}}; } };
  const putState = s => localStorage.setItem(storeKey,JSON.stringify(s));
  let level = "B1", mode = "cards", index = 0, translatorBusy = false;
  const words = () => BANK[level].map((w,i)=>({word:clean(w[0]),meaning:clean(w[1]),example:clean(w[2]),id:level+":"+i,level}));
  const state = getState();
  root.innerHTML = `
    <div class="section-head"><div><span class="eyebrow">MENTIVO LANGUAGE LAB</span><h2>📚 Vocabulary Mastery</h2><p>Learn, recall, practise and track your English vocabulary.</p></div><span class="section-mark">CEFR</span></div>
    <div id="vh-stats" class="cards" style="grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin:16px 0"></div>
    <div id="vh-levels" style="display:flex;gap:8px;flex-wrap:wrap;margin:14px 0"></div>
    <div id="vh-modes" style="display:flex;gap:8px;flex-wrap:wrap;margin:14px 0"></div>
    <div id="vh-work" class="card" style="padding:18px;min-height:260px"></div>
    <section class="card" style="padding:18px;margin-top:16px"><h3>🌐 Universal Translator</h3><p>Translate words, phrases and sentences. Choose the source and target languages.</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px">
       <label>From<select id="vh-from" style="width:100%;padding:11px;border:1px solid var(--line);border-radius:10px"><option>Auto-detect</option><option>English</option><option>Uzbek</option><option>Russian</option><option>Turkish</option><option>Kazakh</option><option>Arabic</option><option>French</option><option>German</option><option>Spanish</option><option>Chinese</option><option>Japanese</option></select></label>
       <label>To<select id="vh-to" style="width:100%;padding:11px;border:1px solid var(--line);border-radius:10px"><option>Uzbek</option><option>English</option><option>Russian</option><option>Turkish</option><option>Kazakh</option><option>Arabic</option><option>French</option><option>German</option><option>Spanish</option><option>Chinese</option><option>Japanese</option></select></label>
      </div>
      <textarea id="vh-source" rows="3" placeholder="Enter any word, phrase or sentence…" style="width:100%;margin-top:12px;padding:12px;border:1px solid var(--line);border-radius:10px"></textarea>
      <button id="vh-translate" class="btn" style="margin-top:10px">Translate ↗</button><div id="vh-result" aria-live="polite" style="margin-top:12px"></div>
    </section>`;
  const $ = id => document.getElementById(id);
  const render = () => {
    const all = Object.values(BANK).flat().length;
    $("vh-stats").innerHTML = [
      ["Word bank",all+" words"],["Mastered",state.known.length],["Saved",state.saved.length]
    ].map(([a,b])=>'<div class="card" style="padding:14px"><small>'+a+'</small><h2 style="margin:5px 0">'+b+'</h2></div>').join("");
    $("vh-levels").innerHTML = Object.keys(BANK).map(l=>'<button data-level="'+l+'" class="'+(l===level?'on':'')+'">'+l+' <small>('+BANK[l].length+')</small></button>').join("");
    $("vh-modes").innerHTML = [["cards","🃏 Flashcards"],["quiz","✍️ Quiz"],["type","⌨️ Write it"],["match","🔗 Match"],["saved","⭐ Saved"],["review","🔁 Review"]].map(([m,t])=>'<button data-mode="'+m+'" class="'+(mode===m?'on':'')+'">'+t+'</button>').join("");
    drawWork();
  };
  function drawWork(){
    const list = words();
    const w = list[index % list.length];
    const area = $("vh-work");
    if(mode==="cards"){
      area.innerHTML='<div style="display:flex;justify-content:space-between;gap:10px"><span class="eyebrow">'+level+' VOCABULARY</span><span>'+(index+1)+' / '+list.length+'</span></div><button id="vh-flip" class="flash" style="width:100%;margin:18px 0;padding:28px;border-radius:14px;min-height:170px"><span id="vh-face">'+esc(w.word)+'</span></button><p class="muted-note">Tap the card to reveal its meaning and example.</p><div style="display:flex;gap:8px;flex-wrap:wrap"><button id="vh-prev">← Previous</button><button id="vh-next">Next →</button><button id="vh-save">☆ Save word</button><button id="vh-known" class="btn">✓ I know this</button></div>';
      let flipped=false;
      $("vh-flip").onclick=()=>{flipped=!flipped;$("vh-face").innerHTML=flipped?'<b>'+esc(w.meaning)+'</b><br><small>'+esc(w.example)+'</small>':esc(w.word)};
      $("vh-prev").onclick=()=>{index=(index+list.length-1)%list.length;drawWork()};
      $("vh-next").onclick=()=>{index=(index+1)%list.length;drawWork()};
      $("vh-save").onclick=()=>{if(!state.saved.includes(w.id))state.saved.push(w.id);putState(state);render()};
      $("vh-known").onclick=()=>{if(!state.known.includes(w.id))state.known.push(w.id);state.reviews[w.id]=Date.now();putState(state);index=(index+1)%list.length;render()};
    } else if(mode==="quiz"){
      const opts=[w.meaning,...list.filter(x=>x.id!==w.id).sort(()=>Math.random()-.5).slice(0,3).map(x=>x.meaning)].sort(()=>Math.random()-.5);
      area.innerHTML='<span class="eyebrow">'+level+' · MEANING CHECK</span><h2 style="margin:20px 0">'+esc(w.word)+'</h2><p>Choose the correct Uzbek meaning.</p>'+opts.map((o,i)=>'<button data-answer="'+i+'" style="display:block;width:100%;margin:8px 0">'+esc(o)+'</button>').join('')+'<p id="vh-feedback"></p><button id="vh-next">Next word →</button>';
      area.querySelectorAll("[data-answer]").forEach(b=>b.onclick=()=>{$("vh-feedback").textContent=opts[+b.dataset.answer]===w.meaning?"Correct! ✓":"Not quite. Correct answer: "+w.meaning;area.querySelectorAll("[data-answer]").forEach(x=>x.disabled=true)});
      $("vh-next").onclick=()=>{index=(index+1)%list.length;drawWork()};
    } else if(mode==="type"){
      area.innerHTML='<span class="eyebrow">'+level+' · ACTIVE RECALL</span><h2>'+esc(w.meaning)+'</h2><p>Write the English word.</p><input id="vh-typed" autocomplete="off" placeholder="Your answer"><button id="vh-check" class="btn">Check answer</button><p id="vh-feedback"></p><button id="vh-next">Next →</button>';
      $("vh-check").onclick=()=>{$("vh-feedback").textContent=clean($("vh-typed").value).toLowerCase()===w.word.toLowerCase()?"Correct! ✓":"Correct word: "+w.word};
      $("vh-next").onclick=()=>{index=(index+1)%list.length;drawWork()};
    } else if(mode==="match"){
      const set=list.slice(0,Math.min(6,list.length));
      const shuffled=set.map(x=>x.meaning).sort(()=>Math.random()-.5);
      area.innerHTML='<span class="eyebrow">'+level+' · MATCHING</span><h3>Match each word with its meaning</h3>'+set.map((x,i)=>'<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;align-items:center;margin:9px 0"><b>'+esc(x.word)+'</b><select data-match="'+i+'" style="padding:9px;border:1px solid var(--line);border-radius:8px"><option value="">Choose meaning</option>'+shuffled.map(y=>'<option>'+esc(y)+'</option>').join('')+'</select></div>').join('')+'<button id="vh-match-check" class="btn">Check matches</button><p id="vh-feedback"></p>';
      $("vh-match-check").onclick=()=>{let n=0;set.forEach((x,i)=>{if(area.querySelector('[data-match="'+i+'"]').value===x.meaning)n++});$("vh-feedback").textContent="Correct matches: "+n+" / "+set.length};
    } else {
      const saved=state.saved.map(id=>Object.values(BANK).flat().find(x=>Object.keys(BANK).some(l=>BANK[l].indexOf(x)>=0)&&id===Object.keys(BANK).find(l=>BANK[l].includes(x))+":"+BANK[Object.keys(BANK).find(l=>BANK[l].includes(x))].indexOf(x))).filter(Boolean);
      const review=mode==="review"?words().filter(x=>!state.known.includes(x.id)):saved;
      area.innerHTML='<span class="eyebrow">'+(mode==="review"?"REVIEW SESSION":"YOUR SAVED WORDS")+'</span><h3>'+(mode==="review"?"Words to revise":"Saved vocabulary")+'</h3>'+(review.length?review.map(x=>'<p><b>'+esc(x.word)+'</b> — '+esc(x.meaning)+'<br><small>'+esc(x.example)+'</small></p>').join(""):'<p>No words here yet. Save words while studying or mark words for review.</p>');
    }
  }
  $("vh-levels").onclick=e=>{const b=e.target.closest("[data-level]");if(!b)return;level=b.dataset.level;index=0;render()};
  $("vh-modes").onclick=e=>{const b=e.target.closest("[data-mode]");if(!b)return;mode=b.dataset.mode;index=0;render()};
  $("vh-translate").onclick=async()=>{if(translatorBusy)return;const source=clean($("vh-source").value);if(!source){$("vh-result").textContent="Enter text to translate.";return}translatorBusy=true;$("vh-translate").disabled=true;$("vh-result").textContent="Translating…";try{if(typeof window.call!=="function")throw Error("Translation service is not connected yet.");const from=$("vh-from").value,to=$("vh-to").value;const d=await window.call("chat",{subject:"Mentivo Translator",message:"Translate the following text from "+from+" into "+to+". Return only the accurate translation, preserving meaning and tone. Text: "+source});$("vh-result").innerHTML='<div class="card" style="padding:14px"><b>Translation</b><p>'+esc(d.reply||d.error||"No translation returned.")+'</p><button id="vh-copy">Copy translation</button></div>';if($("vh-copy"))$("vh-copy").onclick=()=>navigator.clipboard?.writeText(d.reply||"")}catch(e){$("vh-result").textContent="Translation is currently unavailable: "+e.message}finally{translatorBusy=false;$("vh-translate").disabled=false}};
  render();
})();