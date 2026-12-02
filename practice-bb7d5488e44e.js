'use strict';
(() => {
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const STORE = 'kaijiang-progress-v1';
  const blankState = () => ({favorites: [], seen: [], notes: {}, history: []});
  function readState() {
    try { return validateState(JSON.parse(localStorage.getItem(STORE))) } catch { return blankState() }
  }
  function validateState(s) {
    if (!s || !Array.isArray(s.favorites) || !Array.isArray(s.seen) || !s.notes || Array.isArray(s.notes) || typeof s.notes !== 'object' || !Array.isArray(s.history)) throw Error('练习备份格式不正确');
    if ([...s.favorites, ...s.seen].some(x => typeof x !== 'string') || Object.values(s.notes).some(x => typeof x !== 'string')) throw Error('笔记或收藏格式不正确');
    if (s.history.some(x => !x || typeof x.id !== 'string' || typeof x.title !== 'string' || !Number.isFinite(x.time) || typeof x.note !== 'string')) throw Error('练习记录格式不正确');
    return {favorites:s.favorites,seen:s.seen,notes:s.notes,history:s.history};
  }
  let state = readState(), bank = window.LOCAL_BANK || window.FAST_BANK || window.DEMO_BANK;
  let current = null, view = 'practice', libraryLimit = 30, storageWarned = false;
  let stage = 'prep', remaining = 1200, deadline = null, tickHandle = null, toastHandle;
  const durations = {prep:20, teach:10, review:5};
  function node(tag, cls, text) { const el = document.createElement(tag); if(cls) el.className = cls; if(text !== undefined) el.textContent = text; return el }
  function toast(text) { $('#toast').textContent=text; $('#toast').classList.add('show'); clearTimeout(toastHandle); toastHandle=setTimeout(() => $('#toast').classList.remove('show'),3600) }
  function persist() { try { localStorage.setItem(STORE, JSON.stringify(state)); $('#note-status').textContent='已保存到本机' } catch { if(!storageWarned) {toast('浏览器未能保存进度，请导出练习备份。');storageWarned=true} $('#note-status').textContent='未保存，请导出备份' } }
  function favoriteButton(q) { const b=node('button','favorite'+(state.favorites.includes(q.id)?' saved':''),state.favorites.includes(q.id)?'★':'☆'); b.setAttribute('aria-label',state.favorites.includes(q.id)?'取消收藏':'收藏题目'); b.setAttribute('aria-pressed',String(state.favorites.includes(q.id))); b.onclick=() => {state.favorites=state.favorites.includes(q.id)?state.favorites.filter(x=>x!==q.id):[...state.favorites,q.id];persist();updateStats();if(current) renderQuestion();if(view==='library') renderLibrary()}; return b }
  function badge(text,gray=false) { return node('span','badge'+(gray?' gray':''),text) }
  function setView(name) { view=['practice','library','progress'].includes(name)?name:'practice'; $$('[id$="-view"]').forEach(x => x.hidden=x.id!==view+'-view');$$('.nav').forEach(b=>b.classList.toggle('active',b.dataset.view===view));if(view==='library')renderLibrary();if(view==='progress')renderProgress();window.scrollTo({top:0,behavior:'instant'}) }
  $$('.nav').forEach(b => b.onclick=()=>{location.hash=b.dataset.view;setView(b.dataset.view)});
  addEventListener('hashchange',()=>setView(location.hash.slice(1)));
  function setupBank() {
    $('#draw').disabled=false;
    for (const [select,field,label] of [[$('#year-filter'),'year','全部年份'],[$('#type-filter'),'type','全部课型']]) {
      select.replaceChildren(new Option(label,''));[...new Set(bank.map(x=>x[field]))].sort().reverse().forEach(value=>select.add(new Option(value,value)));
    }
    current=null;$('#notes').value='';$('#notes').disabled=true;$('#complete').disabled=true;
    $('#question-card').replaceChildren(node('div','empty-state'));
    const e=$('#question-card .empty-state'); e.append(node('div','empty-icon','▤'),node('h3','','你的下一堂课，等待开讲'),node('p','','选择年份和课型，点击「随机抽一题」。'));
    const drawButton=node('button','button outline','开始抽题');drawButton.onclick=draw;e.append(drawButton);
    $('#bank-mode').textContent=bank.every(q=>q.year==='原创演示')?'原创演示题库':'高中英语真题库';
    $('#practice-view .page-heading p').textContent=bank.every(q=>q.year==='原创演示')?'先用原创演示题试一试，也可导入自己的真题库。':'随机抽一道真题，给自己一次站上讲台的机会。';
    $('#bank-info').textContent=`当前题库共 ${bank.length} 道题。${bank.every(q=>q.year==='原创演示')?'目前展示原创演示题，可导入个人真题库。':'已加载完整真题库，打开即可抽题。'}`;
    updateStats();resetTimer();
  }
  function pool() { return bank.filter(q=>(!$('#year-filter').value||q.year===$('#year-filter').value)&&(!$('#type-filter').value||q.type===$('#type-filter').value)&&(!$('#favorites-only').checked||state.favorites.includes(q.id))) }
  function updateStats() { $('#stat-bank').textContent=bank.length;$('#nav-count').textContent=bank.length;$('#stat-completed').textContent=state.history.length;const p=pool();$('#pool-count').textContent=`${p.length} 道符合 · ${p.filter(q=>!state.seen.includes(q.id)).length} 道未抽`; }
  ['#year-filter','#type-filter','#favorites-only'].forEach(s=>$(s).onchange=updateStats);
  function randomIndex(n) { const range=4294967296, limit=range-range%n;const bytes=new Uint32Array(1);do {crypto.getRandomValues(bytes)} while(bytes[0]>=limit);return bytes[0]%n }
  function draw() {
    const p=pool(), fresh=p.filter(q=>!state.seen.includes(q.id));
    if(!p.length) return toast('这个范围还没有题目，试试调整筛选条件。');
    if(!fresh.length) return toast('这个范围的题目已全部抽过。可重置抽题记录后继续。');
    openQuestion(fresh[randomIndex(fresh.length)],true); toast('题目已抽好，准备开讲。');
  }
  $('#draw').onclick=draw;
  $('#reset-deck').onclick=()=>{const ids=new Set(pool().map(q=>q.id));state.seen=state.seen.filter(id=>!ids.has(id));persist();updateStats();toast('已重置当前范围的抽题记录。')};
  function openQuestion(q, drawn=false) {
    document.dispatchEvent(new CustomEvent("ning:question"));
    current=q; if(drawn&&!state.seen.includes(q.id)) state.seen.push(q.id);
    stage='prep';$$('[data-stage]').forEach(b=>b.classList.toggle('selected',b.dataset.stage===stage));resetTimer();
    $('#notes').disabled=false;$('#notes').value=Object.hasOwn(state.notes,q.id)?state.notes[q.id]:'';$('#complete').disabled=false;
    persist();renderQuestion();updateStats();setView('practice');requestAnimationFrame(()=>$('#question-card').scrollIntoView({block:'start',behavior:'instant'}));
  }
  function renderQuestion() {
    const q=current;if(!q)return;const card=$('#question-card');card.replaceChildren();
    const head=node('div','question-head'),top=node('div','question-top'),tags=node('div');tags.append(badge(q.type+'课'),badge(q.year,true));top.append(tags,favoriteButton(q));
    head.append(top,node('h2','',q.title),node('div','source',`来源：${q.source}${q.page?' · 原文件第 '+q.page+' 页':''}`));card.append(head);
    const body=node('div','question-body');
    if(q.materialBundle && !q.materialReady) {
      const loading=node('div','material-status');loading.setAttribute('role','status');
      loading.append(node('p','',q.materialError?'原题图片暂未加载成功，可重试。':'正在加载本题原图，文字材料可先阅读。'));
      if(q.materialError) { const retry=node('button','button outline small','重试加载原图');retry.onclick=()=>{delete q.materialError;renderQuestion()};loading.append(retry) }
      body.append(loading,node('div','paper-label','教学材料 · 文字预览，划线与图表以原图为准'));
      const preview=node('div','passage');preview.lang='en';q.article.split(/\n\s*\n/).forEach(t=>preview.append(node('p','',t)));body.append(preview);
      const req=node('div','requirements');req.append(node('h3','','基本要求'),node('p','',q.requirements));body.append(req);
      if(!q.materialLoading && !q.materialError) {
        q.materialLoading=true;
        Promise.resolve().then(()=>window.loadQuestionMaterial(q)).then(()=>{q.materialLoading=false;if(current===q)renderQuestion()}).catch(()=>{q.materialLoading=false;q.materialError=true;if(current===q)renderQuestion()});
      }
    } else if(q.images?.length) {
      body.append(node('div','paper-label','原题题卡 · 保留划线与图表'));
      q.images.forEach((src,i)=>{const img=node('img','original-card');img.src=src;img.decoding='async';img.alt=`${q.title} 原题第 ${i+1} 部分`;body.append(img)});
      const details=node('details'),summary=node('summary','','查看可搜索文字（以原题图为准）');details.append(summary,node('p','passage',q.article));body.append(details);
    } else {
      body.append(node('div','paper-label','TEACHING MATERIAL · 教学材料')); const passage=node('div','passage');passage.lang='en';
      if(q.blocks?.length) q.blocks.forEach(runs=>{const p=node('p');runs.forEach(run=>{if(run.image){const img=node('img');img.src=run.image;img.alt='原题教学材料图片';p.append(img)}else {let text=node(run.underline?'u':'span','',run.text);if(run.bold)text.style.fontWeight='700';p.append(text)}});passage.append(p)});
      else q.article.split(/\n\s*\n/).forEach(text=>passage.append(node('p','',text)));
      body.append(passage);
      const req=node('div','requirements');req.append(node('h3','','基本要求'),node('p','',q.requirements));body.append(req);
    }
    card.append(body);const foot=node('div','question-actions');foot.append(node('span','','本题不含参考教案与逐字稿'));const next=node('button','button outline small','再抽一题');next.onclick=draw;foot.append(next);card.append(foot);
  }
  $('#notes').oninput=()=>{if(current){state.notes[current.id]=$('#notes').value;persist()}};
  $('#complete').onclick=()=>{
    if(current) document.dispatchEvent(new CustomEvent('ning:complete'));
    if(!current)return;pauseTimer();
    state.history.unshift({id:current.id,title:current.title,type:current.type,year:current.year,time:Date.now(),note:$('#notes').value});
    persist();$('#complete').disabled=true;$('#timer-status').textContent='本次练习已记录';updateStats();toast('已记录本次练习，给认真开讲的自己一个肯定。');
  };
  function displayTimer() { const sec=deadline?Math.max(0,Math.ceil((deadline-Date.now())/1000)):Math.ceil(remaining);$('#timer').textContent=String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0');return sec }
  function pauseTimer() {if(deadline!==null)remaining=Math.max(0,(deadline-Date.now())/1000);deadline=null;clearInterval(tickHandle);tickHandle=null;$('#timer-start').textContent=remaining>0?'继续计时':'重新计时';$('#duration').disabled=false;displayTimer()}
  function resetTimer() {pauseTimer();remaining=durations[stage]*60;$('#duration').value=durations[stage];$('#timer-start').textContent='开始计时';$('#timer-status').textContent='准备好后，就开始吧';displayTimer()}
  function startTimer() {
    if(deadline!==null){pauseTimer();$('#timer-status').textContent='计时已暂停';return}
    if(remaining<=0)remaining=durations[stage]*60;
    document.dispatchEvent(new CustomEvent('ning:timer'));deadline=Date.now()+remaining*1000;$('#duration').disabled=true;$('#timer-start').textContent='暂停计时';$('#timer-status').textContent={prep:'备课中，梳理你的课堂思路',teach:'试讲中，把课堂交给自己',review:'复盘中，记下一个可以改进的点'}[stage];
    tickHandle=setInterval(()=>{if(displayTimer()===0){pauseTimer();$('#timer-status').textContent='本阶段时间到，可以进入下一阶段';toast({prep:'备课时间到，准备开始试讲。',teach:'试讲时间到，记下你的复盘。',review:'复盘时间到，记得完成本次练习。'}[stage])}},200);displayTimer();
  }
  $('#timer-start').onclick=startTimer;$('#timer-reset').onclick=resetTimer;
  $$('[data-stage]').forEach(b=>b.onclick=()=>{stage=b.dataset.stage;$$('[data-stage]').forEach(x=>x.classList.toggle('selected',x===b));resetTimer()});
  $('#duration').onchange=()=>{const n=Number($('#duration').value);if(!Number.isInteger(n)||n<1||n>180){$('#duration').value=durations[stage];return toast('请输入 1–180 之间的整数分钟。')}durations[stage]=n;resetTimer()};
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)displayTimer()});
  function renderLibrary() {
    const search=$('#search').value.trim().toLowerCase();const found=bank.filter(q=>(!$('#library-favorites').checked||state.favorites.includes(q.id))&&(!search||[q.title,q.article,q.type,q.year,q.requirements].join(' ').toLowerCase().includes(search)));
    $('#library-count').textContent=`共 ${found.length} 道题${search?' · 搜索结果':''}`;const list=$('#library-list');list.replaceChildren();
    if(!found.length)list.append(node('p','muted','没有符合条件的题目，试试其他关键词。'));
    found.slice(0,libraryLimit).forEach(q=>{const item=node('article','library-item'),tags=node('div');tags.append(badge(q.type+'课'),badge(q.year,true));item.append(tags,node('h3','',q.title),node('p','',q.article||'原题图片材料'));const bottom=node('div','item-bottom'),open=node('button','button outline small','打开练习');open.onclick=()=>openQuestion(q);bottom.append(open,favoriteButton(q));item.append(bottom);list.append(item)});
    $('#load-more').hidden=found.length<=libraryLimit;
  }
  $('#search').oninput=()=>{libraryLimit=30;renderLibrary()};$('#library-favorites').onchange=()=>{libraryLimit=30;renderLibrary()};$('#load-more').onclick=()=>{libraryLimit+=30;renderLibrary()};
  function renderProgress() {
    $('#progress-stats').replaceChildren();
    for(const [value,label] of [[state.history.length,'次完整练习'],[new Set(state.history.map(x=>x.id)).size,'道已练题目'],[state.favorites.length,'道收藏题目']]) {const s=node('div','progress-stat');s.append(node('b','',String(value)),node('span','',label));$('#progress-stats').append(s)}
    const list=$('#history-list');list.replaceChildren();if(!state.history.length)list.append(node('div','empty-state','还没有练习记录。抽一题并点击「完成本次练习」，就会记录在这里。'));
    state.history.slice(0,100).forEach(h=>{const item=node('article','history-item'),text=node('div');text.append(node('h3','',h.title),node('p','',h.note||'本次练习没有填写笔记'));const time=node('time','',new Date(h.time).toLocaleString('zh-CN',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}));time.dateTime=new Date(h.time).toISOString();item.append(text,time);const q=bank.find(x=>x.id===h.id);if(q){const b=node('button','button outline small','再练一次');b.onclick=()=>openQuestion(q);item.append(b)}list.append(item)});
  }
  function download(data,name) {const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=node('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000)}
  $('#manage-bank').onclick=()=>$('#bank-dialog').showModal();$('#bank-mode').onclick=()=>$('#bank-dialog').showModal();$('#bank-mode').style.cursor='pointer';
  $('#close-dialog').onclick=()=>$('#bank-dialog').close();$('#bank-dialog').addEventListener('click',e=>{if(e.target===$('#bank-dialog')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close()}});
  $('#help').onclick=()=>{toast('选范围 → 随机抽题 → 备课与试讲计时 → 记笔记并完成练习。');};
  $('#export-bank').onclick=async()=>{
    const button=$('#export-bank'),exportBank=bank;button.disabled=true;button.textContent='正在准备完整题库…';
    try {
      const pending=exportBank.filter(q=>q.materialBundle&&!q.materialReady);let cursor=0;
      await Promise.all(Array.from({length:Math.min(4,pending.length)},async()=>{while(cursor<pending.length){const q=pending[cursor++];await window.loadQuestionMaterial(q)}}));
      download(exportBank.map(({materialBundle,materialReady,materialLoading,materialError,...q})=>q),'kaijiang-bank.json');
    } catch {toast('部分原题图片未能下载，请稍后重试导出。')} finally {button.disabled=false;button.textContent='导出当前题库'}
  };$('#export-progress').onclick=()=>download({format:'kaijiang-progress-v1',state},'kaijiang-progress.json');
  const safeImage=s=>typeof s==='string'&&/^data:image\/(?:png|jpe?g|webp|gif);base64,[a-zA-Z0-9+/=\s]+$/.test(s);
  function validateBank(data) {
    if(!Array.isArray(data)||!data.length||data.length>10000)throw Error('题库应为包含 1–10000 道题的 JSON 数组。');
    const ids=new Set();
    return data.map((q,i)=>{
      if(!q||['id','title','type','year','source','article','requirements'].some(k=>typeof q[k]!=='string')||!q.id||!q.title||!q.requirements)throw Error(`第 ${i+1} 道题缺少有效字段。`);
      if(ids.has(q.id))throw Error('题库中有重复的 id。');ids.add(q.id);
      const images=q.images??[],blocks=q.blocks??[];
      if(!Array.isArray(images)||images.some(s=>!safeImage(s))||!Array.isArray(blocks)||blocks.some(p=>!Array.isArray(p)||p.some(r=>!r||!(typeof r.text==='string'||safeImage(r.image)))))throw Error(`第 ${i+1} 道题的材料格式不正确，仅支持内嵌图片。`);
      return {id:q.id,title:q.title,type:q.type,year:q.year,source:q.source,article:q.article,requirements:q.requirements,images,blocks:blocks.map(p=>p.map(r=>safeImage(r.image)?{image:r.image}:{text:r.text,underline:!!r.underline,bold:!!r.bold})),page:Number.isInteger(q.page)&&q.page>0?q.page:undefined};
    });
  }
  $('#import-bank').onchange=async e=>{try{const file=e.target.files[0];if(!file)return;if(file.size>100*1024*1024)throw Error('题库超过 100 MB，请拆分后导入。');const parsed=validateBank(JSON.parse(await file.text()));bank=parsed;setupBank();$('#bank-dialog').close();toast(`已导入 ${bank.length} 道题，材料仅在本地读取。`)}catch(err){toast(err.message)}finally{e.target.value=''}};
  $('#import-progress').onchange=async e=>{try{const file=e.target.files[0];if(!file)return;if(file.size>10*1024*1024)throw Error('练习备份超过 10 MB。');const data=JSON.parse(await file.text());if(data.format!=='kaijiang-progress-v1')throw Error('不是开讲练习备份。');state=validateState(data.state);persist();if(current){$('#notes').value=Object.hasOwn(state.notes,current.id)?state.notes[current.id]:'';renderQuestion()}updateStats();if(view==='progress')renderProgress();if(view==='library')renderLibrary();toast('练习备份已恢复。')}catch(err){toast(err.message)}finally{e.target.value=''}};
  setupBank();setView(location.hash.slice(1));window.KAIJIANG_READY=true;
})();
