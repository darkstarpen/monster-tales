'use strict';
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const STORAGE_KEY = 'monster-tales-book-one-long-v2';
const sceneNames = ['第一章','第二章','第三章','第四章','第五章','第六章','第七章','第八章','第九章','第十章','第十一章','第十二章','第十三章'];
const LAST = CHAPTERS.length-1;
let state = {chapter:-1,furthest:-1,completed:false,revealed:false,note:''};
let storageOK = true;
try {
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
  if(saved && typeof saved === 'object'){
    const furthest = Number.isInteger(saved.furthest) ? Math.max(-1,Math.min(LAST,saved.furthest)) : -1;
    const chapter = Number.isInteger(saved.chapter) ? Math.max(-1,Math.min(furthest,saved.chapter)) : furthest;
    state = {chapter:chapter<0&&furthest>=0?furthest:chapter,furthest,completed:!!saved.completed && furthest === LAST,revealed:!!saved.revealed,note:typeof saved.note==='string'?saved.note.slice(0,12000):''};
  } else {
    // Keep the short edition's state untouched, and carry personal writing forward.
    const previous=JSON.parse(localStorage.getItem('monster-tales-book-one-v1'));
    if(previous&&typeof previous.note==='string')state.note=previous.note.slice(0,12000);
  }
} catch { storageOK = false; }
let currentView = 'story';
let toastTimer;
function persist(){
  try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state));storageOK=true;return true;}
  catch{storageOK=false;return false;}
}
function toast(message){$('#toast').textContent=message;$('#toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),3500);}
function unlocked(m){return state.revealed||m.chapter<=state.furthest;}
function goView(view,scroll=true){
  if(!['story','archive','people','journal'].includes(view))view='story';
  currentView=view;
  $$('.view').forEach(el=>el.hidden=el.id!==`view-${view}`);
  $$('.nav').forEach(el=>{const active=el.dataset.view===view;el.classList.toggle('active',active);if(active)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current');});
  if(view==='archive')renderArchive();
  if(view==='journal')renderJournal();
  if(view==='people')renderPeople();
  history.replaceState(null,'',`#${view}`);
  if(scroll)window.scrollTo({top:0,behavior:'instant'});
}
function refreshProgress(){
  const discovered=MONSTERS.filter(unlocked).length;
  $('#archive-count').textContent=`${discovered} / 6`;
  $('#discovered').textContent=String(discovered).padStart(2,'0');
  $('#chapter-progress').textContent=state.completed?'十三章已读完':state.furthest<0?'未启程':`已走过 ${state.furthest+1} / ${CHAPTERS.length} 章`;
  $('#hero-progress').textContent=state.completed?'已读完 · 可重访每一次相遇':state.furthest<0?`十三章故事 · 约 ${EDITION.readingMinutes} 分钟阅读`:`上次读到：${sceneNames[state.chapter]} · ${CHAPTERS[state.chapter].title}`;
  $('#start').textContent=state.completed?'重访旧城':state.furthest<0?'翻开故事':'继续阅读';
  $('#closing').hidden=!state.completed;
  $('#chapter-track').innerHTML=PARTS.map((part,p)=>`<div class="route-part"><h3>${part}</h3><div class="route-stops">${CHAPTERS.map((c,i)=>{
    if(c.part!==p)return '';
    const available=i<=Math.max(0,state.furthest);
    return `<button class="chapter-stop ${i<=state.furthest?'visited':''} ${i===state.chapter?'active':''} ${available?'':'locked'}" data-chapter="${i}" ${available?'':'disabled'} ${i===state.chapter?'aria-current="step"':''} aria-label="${sceneNames[i]}：${available?c.title:'尚未抵达'}"><small>${sceneNames[i]} / ${available?c.location:'雾中'}</small><strong>${available?c.title:'尚未抵达'}</strong></button>`;
  }).join('')}</div></div>`).join('');
}
function openChapter(index,scroll=true){
  if(!Number.isInteger(index)||index<0||index>LAST)return;
  state.chapter=index;state.furthest=Math.max(state.furthest,index);persist();
  const c=CHAPTERS[index];
  const m=MONSTERS.find(x=>x.id===c.monster);
  $('#reader').hidden=false;
  $('#reader-scene').textContent=sceneNames[index];
  $('#reader-location').textContent=`${c.location} · ${c.time}`;
  const plate=m?`<figure class="chapter-plate"><button class="chapter-image" data-monster="${m.id}" aria-label="放大查看${m.name}完整设定图"><img src="assets/${m.image}.webp" alt="${m.name}完整原始设定图，保留全身形态与全部标注" width="1728" height="2304" loading="lazy"></button><figcaption><span>随行图录 · ${m.name}</span><span>点击插图，展开完整档案</span></figcaption></figure>`:'';
  const encounter=m?`<button class="encounter" data-monster="${m.id}" aria-label="查阅${m.name}的完整设定卡"><img class="encounter-image" src="assets/${m.image}.webp" alt="" loading="lazy"><div><small>这次相遇，已收入档案</small><h3>${m.name}</h3><p>${m.type} / 危险等级：${m.risk}</p></div><span class="encounter-action">查阅设定卡</span></button>`:'';
  const fragments=(c.fragments||[]).map(f=>`<details class="found-page"><summary>${f.title}<span>遗留页</span></summary><div class="script">${prose(f.text)}</div></details>`).join('');
  const remembered=(c.victims||[]).map(id=>{const person=PEOPLE.find(p=>p.id===id);return `<button class="person-link" data-person="${id}"><span>记住这个人</span><strong>${person.name}</strong><small>${person.role}</small></button>`;}).join('');
  $('#chapter-content').innerHTML=`<div class="chapter-kicker">${PARTS[c.part]} / ${sceneNames[index]}</div><h2 class="chapter-title">${c.title}</h2><div class="reading-meta"><span>${c.location} · ${c.time}</span><span>本章约 ${Math.max(1,Math.ceil(c.body.replace(/<[^>]*>/g,'').length/350))} 分钟</span></div><div class="script chapter-prose">${c.body.replace('[[plate]]',plate)}</div>${fragments}${remembered}${encounter}<aside class="chapter-memory"><span>这一页记下</span><p>${c.note}</p></aside><div class="chapter-end"><button class="text-button" id="previous-chapter" ${index===0?'disabled':''}>上一章</button><button class="button dark" id="next-chapter">${index<LAST?c.next:state.completed?'回到卷末':c.next}</button></div>`;
  $('#previous-chapter').addEventListener('click',()=>openChapter(index-1));
  $('#next-chapter').addEventListener('click',()=>{
    if(index<LAST)openChapter(index+1);
    else{state.completed=true;persist();refreshProgress();$('#closing').scrollIntoView({behavior:'smooth',block:'start'});}
  });
  refreshProgress();
  if(scroll){$('#reader').scrollIntoView({behavior:'smooth',block:'start'});$('#chapter-content').focus({preventScroll:true});}
}
function openPerson(id){
  const p=PEOPLE.find(p=>p.id===id);if(!p||p.chapter>state.furthest)return;
  const m=MONSTERS.find(m=>m.id===p.monster);
  $('#detail-content').innerHTML=`<section class="person-detail"><div class="page-kicker">沿途的人 / ${sceneNames[p.chapter]}</div><h2 id="detail-title">${p.name}</h2><p class="person-role">${p.role}</p><p class="person-object">留下：${p.object}</p><h3>活着的时候</h3><p>${p.life}</p><h3>最后的经过</h3><p>${p.death}</p><h3>留下的人</h3><p>${p.after}</p><div class="person-detail-actions"><button class="button dark" id="person-chapter">重读这段故事</button><button class="text-button" id="person-monster">${unlocked(m)?`相关怪物：${m.name}`:'相关怪物尚未揭晓'}</button></div><p class="source-note">人物与经历为长篇改编新增。</p></section>`;
  $('#detail').showModal();$('#detail').scrollTop=0;
  $('#person-chapter').addEventListener('click',()=>{$('#detail').close();goView('story',false);openChapter(p.chapter);});
  $('#person-monster').addEventListener('click',()=>{$('#detail').close();if(unlocked(m))openMonster(m.id);else{goView('archive');toast('这张怪物档案将在后续相遇时揭晓');}});
}
function renderPeople(){
  const people=PEOPLE.filter(p=>p.chapter<=state.furthest);
  $('#people-list').innerHTML=people.length?people.map(p=>`<button class="person-card" data-person="${p.id}"><span class="person-chapter">${sceneNames[p.chapter]} · ${CHAPTERS[p.chapter].location}</span><h2>${p.name}</h2><p class="person-role">${p.role}</p><p class="person-life">${p.life}</p><span class="person-relic">${p.object}</span><span class="person-read">翻阅这段人生</span></button>`).join(''):'<div class="people-empty"><p>还没有带回他们的故事。</p><p>从东门开始，一路慢慢听。</p><button class="button dark" data-begin>翻开第一章</button></div>';
}
function renderArchive(){
  refreshProgress();
  const term=$('#search').value.trim().toLowerCase();
  $('#reveal-all').textContent=state.revealed?'恢复随故事解锁':'提前查阅全部档案';
  $('#archive-hint').textContent=state.revealed?'审阅模式：全部设定可见。故事章节仍按顺序推进。':'档案会随故事推进解锁，未发现的怪物暂不透露。';
  const visible=MONSTERS.filter(m=>!term||unlocked(m)&&[m.name,m.type,m.ability,m.risk].some(v=>v.toLowerCase().includes(term)));
  $('#monster-grid').innerHTML=visible.length?visible.map(m=>unlocked(m)?`<button class="monster-card" data-monster="${m.id}"><div class="monster-picture"><img class="monster-art" src="assets/${m.image}.webp" alt="${m.name}原始设定插画" loading="lazy"><span class="risk ${['高','中高','极高'].includes(m.risk)?'high':''}">危险 · ${m.risk}</span></div><div class="card-type">${m.type}</div><h2>${m.name}</h2><p>${m.quote}</p></button>`:`<div class="monster-card"><div class="monster-picture locked-picture"><span class="locked-symbol" aria-hidden="true">？</span><small>尚未记录</small></div><div class="card-type">${sceneNames[m.chapter]} · 等待相遇</div><h2>雾中来客</h2><p>继续阅读，这一页会慢慢清晰。</p></div>`).join(''):'<p class="empty-search">尚未找到匹配的已发现档案。试试其他关键词。</p>';
}
function openMonster(id){
  const m=MONSTERS.find(x=>x.id===id);if(!m||!unlocked(m))return;
  $('#detail-content').innerHTML=`<div class="detail-layout"><div class="detail-visual"><img id="original-card" src="assets/${m.image}.webp" alt="${m.name}完整原始设定卡，点击放大" tabindex="0" role="button" aria-label="放大${m.name}原始设定卡"></div><section class="detail-text"><div class="page-kicker">怪物设定 / 原始档案</div><h2 id="detail-title">${m.name}</h2><div class="detail-meta"><span>${m.type}</span><span class="risk ${['高','中高','极高'].includes(m.risk)?'high':''}">危险等级 · ${m.risk}</span></div><p class="detail-quote">“${m.quote}”</p><dl><dt>外形记录</dt><dd>${m.appearance}</dd><dt>异常能力</dt><dd>${m.ability}</dd><dt>已知弱点</dt><dd>${m.weakness}</dd></dl><div class="detail-rule"><b>随行批注 · 本次改编</b>${m.rule}</div><p class="detail-origin">外形、能力与弱点沿用原始设定卡。点击左侧图像可放大查看。</p><button class="text-button" id="back-to-scene" style="margin-top:20px">${m.chapter<=state.furthest?'重访相遇的那一章':'从故事开篇阅读'}</button></section></div>`;
  $('#detail').showModal();
  const full=()=>{
    $('#detail-content').innerHTML=`<div class="full-art"><button class="text-button" id="back-to-detail" style="margin-bottom:20px">返回文字档案</button><img src="assets/${m.image}.webp" alt="${m.name}完整原始设定卡"><h2 id="detail-title" style="font-size:16px;text-align:center;margin-top:15px">${m.name} · 原始设定卡</h2></div>`;
    $('#detail').scrollTop=0;$('#back-to-detail').addEventListener('click',()=>{$('#detail').close();openMonster(id);});
  };
  $('#original-card').addEventListener('click',full);
  $('#original-card').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();full();}});
  $('#back-to-scene').addEventListener('click',()=>{$('#detail').close();goView('story',false);openChapter(m.chapter<=state.furthest?m.chapter:0);});
}
function renderJournal(){
  $('#collected-notes').innerHTML=state.furthest<0?'<p class="muted" style="font-family:var(--serif);line-height:2">这一页还是空的。<br>翻开故事，带回第一条记录。</p><button class="text-button" data-begin style="margin-top:18px">从旧城入口开始</button>':CHAPTERS.slice(0,state.furthest+1).map((c,i)=>`<div class="collected-note"><small>${sceneNames[i]} / ${c.location}</small><p>${c.note}</p><button data-revisit="${i}">回到这一章</button></div>`).join('');
  $('#personal-note').value=state.note;
  $('#note-count').textContent=`${state.note.length} 字`;
  $('#save-status').textContent=storageOK?'仅保存在当前浏览器':'浏览器存储不可用，请导出手记';
}
function message(title,body,actions=[]){
  $('#message-content').innerHTML=`<h2 id="message-title">${title}</h2>${body}<div class="dialog-actions">${actions.map((a,i)=>`<button class="${i===0?'button dark':'text-button'}" id="message-action-${i}">${a.label}</button>`).join('')}</div>`;
  actions.forEach((a,i)=>$(`#message-action-${i}`).addEventListener('click',()=>{$('#message-dialog').close();a.run?.();}));
  $('#message-dialog').showModal();
}
$('#start').addEventListener('click',()=>openChapter(Math.max(0,state.chapter)));
document.addEventListener('click',e=>{
  const nav=e.target.closest('[data-view]');if(nav)goView(nav.dataset.view);
  const go=e.target.closest('[data-go]');if(go)goView(go.dataset.go);
  const chapter=e.target.closest('[data-chapter]');if(chapter&&!chapter.disabled)openChapter(Number(chapter.dataset.chapter));
  const monster=e.target.closest('[data-monster]');if(monster)openMonster(monster.dataset.monster);
  const person=e.target.closest('[data-person]');if(person)openPerson(person.dataset.person);
  const revisit=e.target.closest('[data-revisit]');if(revisit){goView('story',false);openChapter(Number(revisit.dataset.revisit));}
  if(e.target.closest('[data-begin]')){goView('story',false);openChapter(0);}
  const home=e.target.closest('a[href="#story"]');if(home){e.preventDefault();goView('story');}
});
$('#close-detail').addEventListener('click',()=>$('#detail').close());
$('#close-message').addEventListener('click',()=>$('#message-dialog').close());
$$('dialog').forEach(dialog=>dialog.addEventListener('click',e=>{if(e.target!==dialog)return;const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}));
$('#search').addEventListener('input',renderArchive);
$('#reveal-all').addEventListener('click',()=>{
  if(state.revealed){state.revealed=false;persist();renderArchive();return;}
  message('提前翻阅档案？','<p>你会看到六种怪物的名称、能力和弱点，其中包含后续剧情线索。</p><p>阅读进度不会改变，也可以随时恢复跟随故事解锁。</p>',[{label:'查阅全部设定',run:()=>{state.revealed=true;persist();renderArchive();}},{label:'留给故事揭晓'}]);
});
$('#about').addEventListener('click',()=>message('关于这册故事',`<p>《怪物物语：最后一位观众》长篇修订版，共四部十三章，正文约 ${EDITION.readingMinutes} 分钟。跟随林述寻找妹妹，途经旧城里尚有人等待的地方。</p><p>怪物插画、外形、能力与弱点来自你的原始设定卡。人物、遗物、地点、遇难经过及旅程为本次改编新增，不代表已确认的原世界观历史。</p><p>正文中的死者支线可在“沿途的人”重读。每章的“遗留页”提供信件和记录。档案与人物记录随章节展开，剧情需要的线索均在正文里。</p><p>长篇版使用独立阅读进度，从第一章开始；短篇版的个人手记会带入，旧版存档保留。手记与进度仅存于当前浏览器，不会跨设备同步。</p>`,[{label:'继续翻阅'}]));
$('#personal-note').addEventListener('input',e=>{state.note=e.target.value;$('#note-count').textContent=`${state.note.length} 字`;$('#save-status').textContent=persist()?'已保存于当前浏览器':'保存失败，请导出手记';});
$('#download-notes').addEventListener('click',()=>{
  const notes=CHAPTERS.slice(0,state.furthest+1).map((c,i)=>`${sceneNames[i]} · ${c.title}\n${c.note}`).join('\n\n');
  const blob=new Blob([`怪物物语 · 最后一位观众\n\n随行记录\n${notes||'尚未启程。'}\n\n我的手记\n${state.note||'尚未留下手记。'}\n`],{type:'text/plain;charset=utf-8'});
  const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='怪物物语-随行手记.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('手记已导出为文本文件');
});
$('#reset').addEventListener('click',()=>message('重新走进旧城？','<p>将重置阅读进度和档案解锁状态。你亲手写下的手记会保留。</p>',[{label:'重新开始',run:()=>{state={chapter:-1,furthest:-1,completed:false,revealed:false,note:state.note};persist();$('#reader').hidden=true;refreshProgress();goView('story');toast('故事已回到旧城入口，个人手记已保留');}},{label:'继续当前旅程'}]));
window.addEventListener('hashchange',()=>goView(location.hash.slice(1)));
if(state.chapter>=0)openChapter(state.chapter,false);
refreshProgress();goView(location.hash.slice(1)||'story',false);
