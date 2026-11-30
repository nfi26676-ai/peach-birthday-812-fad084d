const $ = (s) => document.querySelector(s);
const book = $('#book'), scene = $('#scene'), action = $('#action');
const previous = $('#previous'), progress = $('#progress');
const audio = $('#birthday-song'), music = $('#music-toggle');
const box = $('#lightbox'), fullPhoto = $('#full-photo');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const memories = {
  coffee: [['coffee-bag','第一次点的咖啡'],['coffee-sticker','那张联名贴纸']],
  gift: [['gift-box','满满一盒礼物'],['gift-bow','粉色蝴蝶结'],['gift-flower','带花的小袋子']],
  game: [['field','草地上的合影'],['close','靠近一点的瞬间']]
};
const stories = [
  {key:'cover', title:'给你的 <em>26</em> 岁', sub:'这是菲纳里给你包的一份小礼物。', tasks:['拆开信封'], next:'翻开第一段回忆', pose:'mascot', after:'stamp', bg:'desk'},
  {key:'meet', title:'记得那天吗？', sub:'今年 8 月 12 日，我们认识了。', tasks:['给这一天盖个章'], next:'去领一杯咖啡', pose:'stamp', bg:'river'},
  {key:'coffee', title:'第一次请你喝咖啡。', sub:'当不了面递给你，就隔着屏幕给你点一杯。', tasks:['接过她手里的咖啡'], next:'去拆生日礼物', pose:'coffee'},
  {key:'gift', title:'你送我的生日礼物。', sub:'这回轮到我拆啦。', tasks:['拉开粉色丝带'], next:'翻到 26 岁', pose:'mascot', after:'gift'},
  {key:'age', title:'写给 26 岁的你。', sub:'26 岁明明还很年轻嘛，你还是那个人见人爱的 ENTP。', tasks:['贴一颗生日星星'], next:'去提瓦特联机', pose:'mascot', after:'stamp', bg:'scrap'},
  {key:'game', title:'下次原神还一起玩。', sub:'以后也想跟你一起跑图。走到好看的地方，就停下来拍一张。', tasks:['加入联机','按下快门'], next:'听一句悄悄话', pose:'camera'},
  {key:'nick', title:'喂，妈妈？', sub:'想叫你一遍又一遍妈妈，也想一直听你叫我乖宝宝。', tasks:['拨给妈妈','再叫一声','听听她的回复'], next:'去许生日愿望', pose:'phone'},
  {key:'wish', title:'生日快乐，🦊！', sub:'先在心里许个愿。等你许好，我们一起吹蜡烛。', tasks:['一起吹蜡烛'], next:'再从头拆一次', pose:'blow', bg:'party'}
];
const notes = [
  '🦊，生日快乐。第一封信，要从我们认识的那天读起。',
  '从夏天认识你，到现在都快过冬了。想想还是很开心，那天刚好遇见你。',
  '这个蓝袋子，还有那张好离谱的贴纸，我都记得。',
  '粉色蝴蝶结、带花的小袋子，还有满满一盒零食。拆的时候我真的好开心。谢谢🦊，我真的好喜欢。',
  '26 岁也可以做好多好多事。想玩的游戏、想去的地方、突然冒出来的新点子，都可以慢慢去试。',
  '这两张我都想留着。下次上线还叫我呀，想打本就打，想闲逛就一起乱跑。',
  '',
  '有花不完的米，玩不完的游戏！'
];
let page = 0, busy = false, frame = 0, sticker = '玩游戏', started = false;
const steps = stories.map(() => 0);
const current = () => stories[page];
const image = (name) => 'assets/' + name + '.webp';

function prints(key) {
  return '<div class="prints">' + memories[key].map(([file, caption]) =>
    `<button type="button" data-zoom="${file}" aria-label="放大：${caption}"><img src="${image(file)}" alt="${caption}"><span>${caption}</span></button>`
  ).join('') + '</div>';
}

function props(key, step) {
  switch (key) {
    case 'cover': return step ? '<span class="letter reveal">🦊，<br>生日快乐！<i>菲纳里</i></span>' : '';
    case 'meet': return `<div class="calendar"><small>2026 · AUG</small><b>12</b><span>八月 · 相识</span>${step ? '<i class="ink-stamp">相识纪念</i>' : ''}</div>`;
    case 'coffee': return `<div class="coffee-print"><img src="${image('coffee-bag')}" alt=""></div><div class="coffee-label">给🦊的咖啡 <b>${step ? '已签收' : '待领取'}</b></div>`;
    case 'gift':
      if (step) return `<img class="set-photo reveal" src="${image('gift-box')}" alt="打开后的生日礼物盒">`;
      return '<div class="wrapped-box" aria-hidden="true"><span class="gift-tag">给菲纳里</span><span class="silk"><i class="bow-knot"></i></span></div>';
    case 'age': return `<div class="age-type">26<span>岁也可以……</span>${step ? '<b class="stuck">★ '+sticker+'</b>' : ''}</div>`;
    case 'game': {
      const [file, caption] = memories.game[step === 2 ? frame : 0];
      return `<img class="field" src="${image(file)}" alt="${caption}"><span class="lens-tag">提瓦特留影机</span><span class="finder" aria-hidden="true"></span>
        <span class="lens-state">${['等待加入 · 1/2','已联机 · 2/2','相册 · '+(frame+1)+'/2'][step]}</span>`;
    }
    case 'nick': return `<div class="phone-card"><small>来自菲纳里</small><div class="connection">${['等待接通','通话中','通话中','收到回复'][step]}</div>
      <div class="chat-lines">${step>0?'<span>妈妈。</span>':''}${step>1?'<span>妈妈妈妈。</span>':''}${step>2?'<b>乖宝宝。</b>':''}</div></div>`;
    case 'wish': return step ? '<div class="wish-sparks">✦　✧　✦</div>' : '<div class="candle-light" aria-hidden="true"><i></i><i></i></div>';
  }
}

function render(focus) {
  const item=current(), n=steps[page], finished=n===item.tasks.length;
  book.dataset.scene=item.key;
  const pose=n && item.after ? item.after : item.pose;
  const task=item.tasks[n];
  const gallery=finished && ['coffee','gift'].includes(item.key) ? prints(item.key) : '';
  const isAlbum=item.key==='game' && finished;
  const choices=item.key==='age' ? '<div class="choices" aria-label="选择生日贴纸">'+['玩游戏','去旅行','试点新东西'].map(s=>`<button data-choice="${s}" aria-pressed="${finished && s===sticker}">${s}</button>`).join('')+'</div>' : '';
  const album=isAlbum ? '<div class="album-tools"><button data-switch>换一张合影</button><button data-zoom="'+memories.game[frame][0]+'">放大合照</button></div>' : '';
  scene.innerHTML=`<h1 id="title" tabindex="-1">${item.title}</h1><p class="intro">${item.sub}</p>
    <div class="stage ${finished?'complete':''}" data-art="${item.key}" ${item.bg?'style="--back:url('+image(item.bg)+')"':''}>
      ${props(item.key,n)}
      <button class="object" ${isAlbum?'data-switch aria-label="切换合影"':task?'data-task aria-label="'+task+'"':'hidden'}></button>
      <button class="actor" type="button" aria-label="${task?'让她'+task:'戳一戳小人'}"><img src="${image(pose)}" alt=""></button>
    </div>
    ${choices}${album}${gallery}
    ${finished && notes[page]?'<p class="memory-note reveal">'+notes[page]+'</p>':''}`;
  action.innerHTML=`<button type="button" class="primary" ${finished?'data-next':'data-task'}>${task??item.next}</button>`;
  previous.hidden=page===0;
  previous.disabled=busy;
  progress.textContent='✦　'+(page+1)+' / '+stories.length;
  progress.setAttribute('aria-label','第 '+(page+1)+' 幕，共 '+stories.length+' 幕');
  if(focus==='page'){window.scrollTo(0,0); $('#title').focus({preventScroll:true});}
  if(focus==='action')action.firstElementChild.focus({preventScroll:true});
}

function playSong() { started=true; audio.play().catch(syncMusic); }
function syncMusic(){ music.textContent=audio.paused?'播放生日歌':'暂停生日歌'; }
music.hidden=false;
music.onclick=()=>audio.paused?playSong():audio.pause();
['play','pause','error'].forEach(evt=>audio.addEventListener(evt,syncMusic));

function performTask(focus) {
  if(busy || steps[page]>=current().tasks.length)return;
  if(!page && !started)playSong();
  busy=true;
  previous.disabled=true;
  const stage=scene.querySelector('.stage');
  if (current().key === 'gift') stage.querySelector('.actor img').src = image('gift');
  stage.classList.add('performing');
  const takingPhoto=current().key==='game' && steps[page]===1;
  if(takingPhoto)stage.classList.add('shutter');
  setTimeout(()=>{
    steps[page]++;
    if(takingPhoto)frame=1;
    busy=false;
    render(focus);
    if(current().key==='wish')confetti();
  }, reduce.matches?0:560);
}

function confetti() {
  if(reduce.matches)return;
  const stage=scene.querySelector('.stage');
  for(let i=0;i<30;i++){
    const p=document.createElement('i');
    p.className='party-bit';p.style.setProperty('--x',(i*37%100)+'%');
    p.style.setProperty('--delay',(i%7)*.06+'s');
    p.style.backgroundColor=['#e67d89','#f5cc58','#c5aadf','#a9d5bf'][i%4];
    stage.append(p);setTimeout(()=>p.remove(),2100);
  }
}

function switchFrame(){frame=1-frame;render();scene.querySelector('[data-switch].object').focus({preventScroll:true});}

sheetEvents();
function sheetEvents(){
  $('#sheet').addEventListener('click',e=>{
    const btn=e.target.closest('button');
    if(!btn || busy)return;
    if(btn.hasAttribute('data-zoom')){
      const name=btn.dataset.zoom;
      fullPhoto.src=image(name);
      fullPhoto.alt=Object.values(memories).flat().find(([file])=>file===name)?.[1]??'照片';
      box.showModal();return;
    }
    if(btn.hasAttribute('data-switch')){switchFrame();return;}
    if(btn.hasAttribute('data-choice')){
      sticker=btn.dataset.choice;
      if(!steps[page])performTask('action');
      else{render();scene.querySelector('[aria-pressed="true"]').focus({preventScroll:true});}
      return;
    }
    if(btn.matches('.actor') && steps[page]===current().tasks.length){
      if(current().key==='game'){switchFrame();return;}
      if(current().key==='wish')confetti();
      if(!reduce.matches)btn.animate([{transform:'rotate(-5deg)'},{transform:'translateY(-13px) rotate(5deg)'},{transform:'none'}],420);
      return;
    }
    if(btn.hasAttribute('data-task') || btn.matches('.actor')){performTask('action');return;}
    if(btn.hasAttribute('data-next')){
      page=(page+1)%stories.length;
      if(!page){steps.fill(0);frame=0;sticker='玩游戏';}
      render('page');
    }
  });
}
previous.onclick=()=>{if(page && !busy){page--;render('page');}};
let startX=null;
scene.addEventListener('pointerdown',e=>{startX=e.target.closest('.stage')?e.clientX:null;});
scene.addEventListener('pointercancel',()=>{startX=null;});
let suppressClick=false;
scene.addEventListener('pointerup',e=>{
  const drag=startX!==null && Math.abs(e.clientX-startX)>38;
  startX=null;
  if(!drag || busy)return;
  if(current().key==='gift' && !steps[page])performTask('action');
  else if(current().key==='game' && steps[page]===2)switchFrame();
  else return;
  suppressClick=true;setTimeout(()=>{suppressClick=false;},300);
});
scene.addEventListener('click',e=>{if(suppressClick){e.stopPropagation();suppressClick=false;}},true);
box.addEventListener('click',e=>{if(e.target===box)box.close();});
render();
