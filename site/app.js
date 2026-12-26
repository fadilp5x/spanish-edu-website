const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
const icon=name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
const wa=text=>'https://wa.me/917561811877?text='+encodeURIComponent('Hi Milagrós! '+text);
all('[data-wa]').forEach(a=>{
 a.href=wa(a.dataset.wa?'I’m interested in '+a.dataset.wa+'. Could you share the next dates and how to enrol?':'I’d like to book a free online consultation about learning Spanish. Could you share your available times?');
 a.target='_blank';a.rel='noopener'
});
function menu(open){
 $('.menu').setAttribute('aria-expanded',open);
 $('.menu').setAttribute('aria-label',open?'Close navigation':'Open navigation');
 $('header').classList.toggle('open',open)
}
$('.menu').onclick=()=>menu(!$('header').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('.menu'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('header').classList.contains('open')){menu(false);$('.menu').focus()}});
const words=['¡Hola!','Buenos días','¿Cómo estás?','¡Gracias!','Mucho gusto','Hasta luego','¡Bienvenido!','Buenas tardes','Por favor','¡Buena suerte!'];
$('.ticker div').innerHTML=words.map(w=>'<span>'+icon('star')+w+'</span>').join('').repeat(2);
const flags=all('.flag');
function wave(t){
 const rise=Math.sin(t*.0024)*4;
 const d=(a,b)=>'M0 32 C31 '+(-23+a+rise)+' 63 '+(39+a-rise)+' 100 '+(10+rise)+' C66 '+(54-b-rise)+' 43 '+(3-b+rise)+' 0 32Z';
 flags.forEach(f=>{f.children[0].setAttribute('d',d(0,0));f.children[1].setAttribute('d',d(11,6))});
}
wave(0);
// Quiz state lives only in this tab. Nothing is sent when an answer is selected.
const firstRound=[
 ['Mesa',['Table','Window','Chair','Kitchen'],0,'മേശ','Listen for the resemblance between mesa and the Malayalam word മേശ.'],
 ['Camisa',['Camera','Blanket','Shirt','Shoe'],2,'കമീസ്','A white shirt is una camisa blanca.'],
 ['¡Buenos días!',['Good night','Good afternoon','Goodbye','Good morning'],3,'സുപ്രഭാതം','Use this greeting when you meet someone in the morning.'],
 ['Centro comercial',['Town hall','Shopping centre','Cultural centre','Airport'],1,'ഷോപ്പിങ് മാൾ','Centro sounds like centre. Comercial tells you what happens there.'],
 ['Llave',['Wave','Lamp','Door','Key'],3,'ചാവി','La llave de casa is the key to your house.'],
 ['Hasta luego',['Thank you','Excuse me','See you later','Welcome'],2,'പിന്നെ കാണാം','Hasta means “until” and luego means “later”.']
];
const extraWords=[
 ['Agua',['Water','Bread','Tea','Juice'],0,'വെള്ളം','Un vaso de agua is a glass of water.'],
 ['Libro',['Book','Pen','Bag','Letter'],0,'പുസ്തകം','Leo un libro means “I read a book”.'],
 ['Gracias',['Thank you','Sorry','Hello','Good night'],0,'നന്ദി','Say muchas gracias to thank someone warmly.'],
 ['Amigo',['Friend','Father','Teacher','Cousin'],0,'സുഹൃത്ത്','Mi amigo means “my friend”.'],
 ['¿Cuánto cuesta?',['How much is it?','Where is it?','What time is it?','Who is it?'],0,'എത്ര വിലയാണ്?','Ask this before you buy something.'],
 ['Playa',['Beach','Mountain','Town','Garden'],0,'കടൽത്തീരം','Vamos a la playa means “Let’s go to the beach”.'],
 ['Casa',['House','Shop','School','Park'],0,'വീട്','En casa means “at home”.'],
 ['Por favor',['Please','Goodbye','Of course','Thank you'],0,'ദയവായി','Agua, por favor means “Water, please”.'],
 ['Rojo',['Red','Yellow','Blue','Green'],0,'ചുവപ്പ്','Un libro rojo is a red book.'],
 ['Mañana',['Tomorrow','Yesterday','Today','Tonight'],0,'നാളെ','Hasta mañana means “See you tomorrow”.'],
 ['Escuela',['School','Office','Station','Museum'],0,'വിദ്യാലയം','Voy a la escuela means “I go to school”.'],
 ['Pan',['Bread','Milk','Rice','Egg'],0,'റൊട്ടി','Pan con queso is bread with cheese.']
];
let questions=firstRound,index=0,answers=[];
function shuffled(list){
 const a=list.slice();
 for(let i=a.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));
  [a[i],a[j]]=[a[j],a[i]]
 }
 return a
}
function nextRound(){
 const pool=firstRound.concat(extraWords).filter(q=>!questions.some(old=>old[0]===q[0]));
 return shuffled(pool).slice(0,6).map(([term,options,key,clue,tip])=>{
  const mixed=shuffled(options);
  return [term,mixed,mixed.indexOf(options[key]),clue,tip]
 })
}
const total=()=>answers.filter(Boolean).length;
const board=$('#quiz');
function progress(){
 const count=questions.length;
 $('#counter').textContent=index<count?'Question '+(index+1)+' / '+count:'Round complete';
 $('#score').innerHTML=icon('star')+total()+' correct';
 $('#steps').innerHTML=questions.map((_,i)=>{
  const state=i>=answers.length?'':answers[i]?'yes':'no';
  return '<i class="'+state+(i===index?' current':'')+'">'+(i+1)+(state?'<span>'+(answers[i]?'✓':'×')+'</span>':'')+'</i>'
 }).join('');
}
function showQuestion(){
 board.removeAttribute('data-outcome');progress();
 if(index===6){results();return}
 const [term,choices,key,clue,tip]=questions[index];
 board.innerHTML='<div><small>What does this mean in English?</small><h3 tabindex="-1" lang="es">'+term+'</h3><div class="options">'+choices.map((word,i)=>'<button data-letter="'+'ABCD'[i]+'">'+word+'</button>').join('')+'</div><div class="helpers"><button class="hint">Malayalam clue +</button><span lang="ml" hidden>'+clue+'</span></div><div class="reply"></div></div>';
 if(index) $('#quiz h3').focus({preventScroll:true});
 $('.hint').onclick=e=>{e.target.hidden=true;e.target.remove();$('.helpers span').hidden=false};
 // Retain the launch kit’s opt-in es-ES Web Speech control on supported devices.
 const synth=window.speechSynthesis;
 if(synth && 'SpeechSynthesisUtterance' in window){
   const listen=document.createElement('button');listen.className='listen';
   listen.innerHTML='<svg viewBox="0 0 24 24"><path d="M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8m3-11q7 7 0 14"/></svg> Listen';
   listen.setAttribute('aria-label','Hear Spanish pronunciation of '+term);
   listen.onclick=()=>{
    synth.cancel();
    const msg=new SpeechSynthesisUtterance(term);
    msg.lang='es-ES';msg.rate=.85;
    const voices=synth.getVoices();
    const v=voices.find(v=>v.lang==='es-ES')||voices.find(v=>/^es[-_]/i.test(v.lang));
    if(v)msg.voice=v;
    msg.onerror=()=>{listen.textContent='Voice unavailable';listen.disabled=true};
    msg.onend=()=>{listen.style.opacity=1};
    listen.style.opacity=.6;synth.speak(msg)
   };
   $('.helpers').append(listen)
 }
 const opts=all('.options button');
 opts.forEach((el,i)=>el.onclick=()=>{
  if(!el.isConnected||index!==answers.length)return;
  const ok=i===key;answers.push(ok);progress();
  opts.forEach(b=>b.disabled=true);opts[key].className='right';if(!ok)el.className='wrong';
  board.dataset.outcome=ok?'win':'miss';
  const streak=answers.length-1-answers.lastIndexOf(false);
  const praise=['¡Muy bien!','¡Genial!','¡Excelente!','¡Bravo!','¡Así se hace!','¡Fantástico!'][index];
  const title=ok?'<span lang="es">'+praise+'</span> Congratulations!':'Let’s learn this one';
  const tag=ok&&streak>1?streak+' in a row':ok?'+1 point':'Answer';
  $('.reply').innerHTML='<div class="reward"><div class="rewardHead"><b>'+title+'</b><strong>'+tag+'</strong></div>'+
    '<p><b lang="es">'+term+'</b> means “'+choices[key].toLowerCase()+'”. '+tip+'</p>'+
    '<button class="btn">'+(index===5?'See my score':'Next question')+icon('arrow')+'</button></div>';
  if(ok&&!reduced.matches&&!htmlPaused()){
   const pop=document.createElement('div');
   pop.className='shower';pop.setAttribute('aria-hidden','true');
   for(let j=0;j<22;j++){
    const bit=document.createElement('i'),angle=Math.PI*(j/21);
    bit.style.cssText='--dx:'+(Math.cos(angle)*(68+Math.random()*72))+'px;--dy:'+(-Math.sin(angle)*(50+Math.random()*95))+'px;--d:'+(j%5*25)+'ms';
    pop.append(bit)
   }
   $('.reward').append(pop);setTimeout(()=>pop.remove(),1150)
  }
  $('.reply button').focus({preventScroll:true});
  $('.reply button').onclick=e=>{if(!e.currentTarget.isConnected)return;synth?.cancel();index++;showQuestion();keepVisible()};
  keepVisible()
 });
}
function keepVisible(){
 requestAnimationFrame(alignQuiz)
}
function alignQuiz(){
 const panel=$('.gamePanel'),r=panel.getBoundingClientRect();
 const top=$('header').offsetHeight+8;
 const tv=$('#tvControls').getBoundingClientRect();
 const bottom=tv.width&&tv.right>r.left?tv.top-10:innerHeight-10;
 if(r.bottom>bottom||r.top<top||answers.length>index){
  const diff=r.height<=bottom-top?r.top-top-Math.min(30,(bottom-top-r.height)/2):
    (answers.length>index?r.bottom-bottom:r.top-top);
  window.scrollBy({top:diff,behavior:htmlPaused()||index>0?'instant':'smooth'})
 }
}
function results(){
 const score=total(),tier=score>=5?'Embajador':score>=3?'Viajero':'Explorador';
 const message=wa('I scored '+score+'/6 on your Spanish quiz. I’d love to book a free online consultation to find the right Spanish course for me. What times do you have available?');
 board.innerHTML='<div class="finish"><small>'+tier+' · '+(score>=5?'Ambassador':score>=3?'Traveller':'Explorer')+'</small><h3 tabindex="-1">You scored '+score+'/6</h3><strong>Book a free online consultation</strong><p>Talk through your score with a coach and find a course that fits your goals. Your score is included in the WhatsApp draft.</p><a class="btn" target="_blank" rel="noopener" href="'+message+'">'+icon('chat')+'Book on WhatsApp '+icon('arrow')+'</a><div class="again"><button class="link">Try again ↻</button><button class="link">New words →</button></div></div>';
 $('#quiz h3').focus({preventScroll:true});
 all('.again button').forEach((btn,i)=>btn.onclick=()=>{
  if(i===1)questions=nextRound();
  answers=[];index=0;showQuestion();$('.options button').focus({preventScroll:true});keepVisible()
 });
 if(score>=5&&!reduced.matches&&!htmlPaused()){
  const burst=document.createElement('div');burst.className='confetti';
  for(let i=0;i<42;i++){
   const bit=document.createElement('i');
   bit.style.cssText='background:'+['#f52a30','#f4b811','#0089b9'][i%3]+';left:'+Math.random()*100+'%;animation-delay:'+Math.random()*.65+'s';
   burst.append(bit)
  }
  board.append(burst);setTimeout(()=>burst.remove(),2700)
 }
}
showQuestion();
const modal=$('dialog'),viewer=$('#viewer'),external=$('#external');
function openMedia(type){
 modal.className=type;external.hidden=type==='poster';modal.showModal()
}
document.addEventListener('click',e=>{
 const btn=e.target.closest('[data-video]');if(!btn)return;
 const id=btn.dataset.video;
 const player=document.createElement('iframe');
 player.title=btn.getAttribute('aria-label')||btn.textContent.trim();
 player.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';
 player.referrerPolicy='strict-origin-when-cross-origin';
 player.src='https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&rel=0&playsinline=1';
 external.href='https://www.youtube.com/watch?v='+id;
 viewer.replaceChildren(player);openMedia(btn.matches('.reel')?'short':'wide')
});
$('#close').onclick=()=>modal.close();
modal.addEventListener('click',e=>{
 const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()});
modal.onclose=()=>viewer.replaceChildren();

function htmlPaused(){return document.documentElement.classList.contains('still')}
const stories=[
 ['Muhammed Suhail','unv','Casa de Español has made learning Spanish incredibly easy and enjoyable for me, opening up a world of possibilities!'],
 ['Aakhil Perumugam','337','The Casa de Español program has encouraged me to expand my linguistic horizons in Spain, opening new avenues to elevate my photojournalism to new heights.'],
 ['Muhammed Farhan','esf','With Casa de Español, I\'ve effortlessly overcome the biggest pain point of grammar, gaining well-rounded training that\'s crucial for my goal of translating Spanish Islamic works into English.']
];
$('#students').innerHTML=stories.map(([name,file])=>'<button><img loading="lazy" src="media/'+file+'.webp" alt="">'+name+'</button>').join('');
const students=all('#students button');
students.forEach((button,i)=>button.onclick=()=>{
 students.forEach(b=>b.setAttribute('aria-pressed',b===button));
 $('#quote').textContent='“'+stories[i][2]+'”';
 if(!reduced.matches&&!htmlPaused())$('#quote').animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'translateY(0)'}],{duration:300})
});
students[0].click();
$('#quote').setAttribute('aria-live','polite');
const clips=[
 [['u6mSrdD2fS8','Say “good job”'],['--ZPmf6vG0k','Introduce yourself'],['E14Y29eaFi8','He, she and you'],['PVZ6RDrwwJ8','Buenos días'],['wmXG0yGqSaQ','Wish someone luck'],['8qGIY2KCFVc','Say “we are”']],
 [['-u6r6A3I0vU','Travel phrases'],['yKVWNBKCJv4','Kochi Water Metro'],['H8p0IKXRCPA','Cycling in Singapore'],['MYhL8RkT8j0','Munnar'],['lJ1Bcb74Hho','Thirunelli, Wayanad'],['yKogf7QB5-Y','Marina Bay Sands']],
 [['MXKcwt5XnhY','Beautiful words'],['wQuTDG5Vvno','Clothes'],['KUUvqwzyCdE','Passion fruit'],['mVW_tQDNaBo','At the mall'],['pGw7lyD_ruk','Say “take care”'],['BdQ4CSqM0XM','Hill Palace']]
];
const modes=all('.modes button');
function showClips(i){
 modes.forEach((m,j)=>m.setAttribute('aria-pressed',i===j));
 $('#reels').innerHTML=clips[i].map(([id,name])=>'<button class="reel" data-video="'+id+'"><figure><img loading="lazy" src="media/'+id+'.webp" alt=""><span>'+icon('play')+'</span></figure>'+name+'</button>').join('');
}
showClips(0);
modes.forEach((btn,i)=>btn.onclick=()=>{
 if(btn.getAttribute('aria-pressed')==='true')return;
 showClips(i);
 if(!paused)gsap.from('.reel figure',{rotationY:50,y:25,opacity:0,stagger:.06,duration:.55,ease:'power3.out'})
});
all('[data-poster]').forEach(btn=>btn.onclick=()=>{
 const img=new Image();img.alt=btn.querySelector('img').alt;img.src=btn.querySelector('img').src;
 viewer.replaceChildren(img);openMedia('poster');
});
all('.tiny').forEach(btn=>btn.onclick=()=>{
 const wasOpen=btn.getAttribute('aria-expanded')==='true';
 all('.tiny').forEach(el=>el.setAttribute('aria-expanded','false'));
 btn.setAttribute('aria-expanded',String(!wasOpen));
});
document.addEventListener('click',e=>{if(!e.target.closest('.tiny'))all('.tiny').forEach(el=>el.setAttribute('aria-expanded','false'))});
all('details').forEach(d=>d.addEventListener('toggle',()=>{
 if(d.open)d.parentElement.querySelectorAll('details').forEach(o=>{if(o!==d)o.open=false});
}));
let paused=reduced.matches;
const films=[
 ['IDvL00SC5QM','Spanish workshop in Malayalam','0:57'],
 ['xSGA27EIrRs','Speaking Spanish with students','0:31'],
 ['UAeLbJI5J7g','Welcoming Pablo from Spain','0:18'],
 ['MIyxWlNFAGc','Spanish students’ meet','0:49'],
 ['xneOAT20Pcs','My first Spanish speech','3:00']
];
// One player, positioned against two measured slots. Scrolling never reloads the frame.
const unit=$('#filmUnit'),home=$('#filmHome'),dock=$('#heroDock'),sound=$('#classSound');
const desk=matchMedia('(min-width: 1060px)');
let selected=0,seen=false,player=null,frame=null,active=false,playIntent=false;
const stage=$('#screen'),strip=$('#filmstrip'),start=$('#startFilm');
strip.innerHTML=films.map(([id,name,time],i)=>'<button type="button" aria-label="Play '+name+' ('+time+')" aria-pressed="'+(i===0)+'"><img loading="lazy" src="media/'+id+'.webp" alt=""><span>'+time+'</span></button>').join('');
// Keep the original iframe mounted. The desktop dock follows a playing film,
// while phones keep the full film inline and carry only its controls.
let started=false;
const tvToggle=$('.tvToggle');
function updateTransport(){
 const label=active?'Pause class':'Resume class';
 if(tvToggle.getAttribute('aria-label')!==label){
  tvToggle.setAttribute('aria-label',label);tvToggle.innerHTML=icon(active?'pause':'play')
 }
}
tvToggle.onclick=()=>{
 if(!player)return;
 if(active)player.pauseVideo();else player.playVideo()
};
$('.tvReturn').onclick=()=>{
 $('#academy').scrollIntoView({block:'start'});
 sound.focus({preventScroll:true})
};
$('.tvStop').onclick=()=>{stopFilm()};
$('.tvSize').onclick=e=>{
 const slim=unit.classList.toggle('slim');
 e.currentTarget.setAttribute('aria-label',slim?'Expand player':'Minimise player');
 e.currentTarget.setAttribute('aria-pressed',slim);
};
document.addEventListener('fullscreenchange',()=>fitFilm());
function fitFilm(){
 const homeRect=(desk.matches?home:stage).getBoundingClientRect();
 const below=homeRect.bottom<$('header').offsetHeight+10;
 unit.classList.toggle('following',!!frame&&started&&below&&!document.fullscreenElement);
 if(!desk.matches){unit.removeAttribute('style');unit.classList.remove('inHero');return}
 const a=dock.getBoundingClientRect(),b=home.getBoundingClientRect(),root=$('main').getBoundingClientRect();
 const t=Math.min(1,Math.max(0,scrollY/Math.max(1,b.top+scrollY-innerHeight*.29)));
 const u=paused?(t>.52?1:0):t*t*(3-2*t);
 const lerp=k=>a[k]+(b[k]-a[k])*u;
 const style=unit.style;
 style.left=(lerp('left')-root.left)+'px';style.top=(lerp('top')-root.top)+'px';
 style.width=lerp('width')+'px';style.height=(lerp('height')+40*u)+'px';
 unit.classList.toggle('inHero',u<.58)
}
function soundState(){
 updateTransport();
 const audible=active && player && typeof player.isMuted==='function' && !player.isMuted() && player.getVolume()>0;
 const playing=!!audible;
 if(sound.dataset.playing===String(playing))return;
 sound.dataset.playing=String(playing);
 const label=playing?'Mute class':'Hear the class';
 sound.innerHTML=icon(playing?'quiet':'volume')+label;
 $('#hear').innerHTML=icon(playing?'quiet':'volume');
 $('#hear').setAttribute('aria-label',label);
 $('#hear').classList.toggle('audible',playing)
}
function stopFilm(){
 started=false;unit.classList.remove('following');frame?.remove();frame=null;
 if(player){try{player.destroy()}catch{}player=null}
 active=false;playIntent=false;soundState();
 stage.classList.remove('playing');start.hidden=false;
}
// Give mobile embeds the dimensions of the actual screen, including after rotation.
// The same iframe stays mounted so resizing does not restart playback.
function syncEmbedSize(){
 if(!frame||desk.matches||document.fullscreenElement)return;
 const w=stage.clientWidth,h=stage.clientHeight;
 if(!w||!h)return;
 if(frame.width!==String(w))frame.width=String(w);
 if(frame.height!==String(h))frame.height=String(h);
}
new ResizeObserver(syncEmbedSize).observe(stage);
function attachAPI(){
 if(player||!frame||!window.YT?.Player)return;
 const local=frame;
 player=new YT.Player(local,{events:{
   onStateChange(e){if(frame!==local)return;active=e.data===1;
     if(active)started=true;
     if(e.data===0)started=false;
     soundState();fitFilm()},
   onReady(e){if(frame!==local)return;syncEmbedSize();
     if(playIntent){e.target.unMute();e.target.playVideo()}
     active=e.target.getPlayerState()===1;if(active)started=true;soundState();fitFilm();
   },
   onAutoplayBlocked(){if(frame===local){active=false;soundState()}},
   onError(){if(frame===local){stopFilm();sound.textContent='Retry class';delete sound.dataset.playing}}
 }})
}
window.onYouTubeIframeAPIReady=attachAPI;
function playFilm(n){
 stopFilm();selected=n;seen=true;playIntent=true;
 const [id,title]=films[n];
 const el=document.createElement('iframe');frame=el;syncEmbedSize();
 el.title=title;el.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';
 el.referrerPolicy='strict-origin-when-cross-origin';
 el.src='https://www.youtube-nocookie.com/embed/'+id+'?rel=0&playsinline=1&autoplay=1&mute=0&enablejsapi=1&origin='+encodeURIComponent(location.origin);
 $('#now').textContent=title;
 $('#ytDirect').href=$('#onTube').href='https://www.youtube.com/watch?v='+id;
 all('#filmstrip button').forEach((b,i)=>b.setAttribute('aria-pressed',i===n));
 stage.querySelector('img').src='media/'+id+'.webp';
 stage.querySelector('img').alt=title;
 el.onload=()=>{
  if(el!==frame||!el.isConnected)return;
  syncEmbedSize();stage.classList.add('playing')
 };
 start.hidden=true;stage.append(el);
 if(!$('#ytAPI')){const api=document.createElement('script');api.src='https://www.youtube.com/iframe_api';api.id='ytAPI';document.head.append(api)}
 attachAPI()
}
function toggleSound(){
 if(!frame){playFilm(selected);return}
 if(player && typeof player.playVideo==='function'){
  if(sound.dataset.playing==='true'){player.mute();playIntent=false}
  else{playIntent=true;player.unMute();if(player.getVolume()===0)player.setVolume(75);player.playVideo()}
  setTimeout(soundState,180)
 }else if(stage.classList.contains('playing'))playFilm(selected);else playIntent=true
}
start.onclick=()=>playFilm(selected);
$('#hear').onclick=()=>{
 if(sound.dataset.playing!=='true')stage.scrollIntoView({block:'center'});
 toggleSound()
};
sound.onclick=toggleSound;
setInterval(()=>{if(frame&&!document.hidden)soundState()},750);
all('#filmstrip button').forEach((b,i)=>b.onclick=()=>{playFilm(i);if(stage.getBoundingClientRect().top<$('header').offsetHeight)stage.scrollIntoView({block:'center'})});
let filmDelay;
function autoClass(){
 clearTimeout(filmDelay);
 if(seen||paused||modal.open||navigator.connection?.saveData||document.hidden||document.documentElement.classList.contains('opening'))return;
 const rect=stage.getBoundingClientRect();
 const visible=Math.min(rect.bottom,innerHeight)-Math.max($('header').offsetHeight,rect.top);
 if(visible/rect.height>.5)playFilm(0)
}
new IntersectionObserver(entries=>{
 clearTimeout(filmDelay);
 if(entries[0].intersectionRatio>.5)filmDelay=setTimeout(autoClass,220);

},{threshold:[0,.01,.51,.65,1]}).observe(stage);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&frame)player?.pauseVideo?.();else autoClass()});
new MutationObserver(()=>{if(modal.open&&modal.className!=='poster'&&frame){if(player?.pauseVideo)player.pauseVideo();else stopFilm()}}).observe(modal,{attributes:true,attributeFilter:['open']});
fitFilm();
new ResizeObserver(fitFilm).observe(home);

// Keep the entrance short on fast connections and skippable on slow ones.
const html=document.documentElement,loader=$('#loader');
let opened=false,intro,loadTick;
function revealPage(){
 clearInterval(loadTick);
 loader.remove();$('#wipe')?.remove();html.classList.remove('opening');
 requestAnimationFrame(()=>{fitFilm();autoClass()})
}
const skip=()=>{if(!loader.isConnected&&!intro?.isActive())return;opened=true;intro?.progress(1);revealPage()};
function welcome(){
 if(opened)return;
 opened=true;clearInterval(loadTick);
 if(paused||!html.classList.contains('opening')||scrollY>20){skip();return}
 $('.runway div').style.width='100%';
 const word=$('.big text');
 const ns='http://www.w3.org/2000/svg';
 const mask=document.createElementNS(ns,'clipPath');mask.id='letterReveal';
 const n=word.getNumberOfChars();
 const edges=Array.from({length:n+1},(_,i)=>i===0?-6:i===n?1206:word.getStartPositionOfChar(i).x);
 for(let i=0;i<n;i++){
  const rect=document.createElementNS(ns,'rect');
  rect.setAttribute('x',edges[i]-.5);rect.setAttribute('width',edges[i+1]-edges[i]+1);
  rect.setAttribute('y','-10');rect.setAttribute('height',330);mask.append(rect)
 }
 $('.big').prepend(mask);word.setAttribute('clip-path','url(#letterReveal)');
  intro=gsap.timeline({defaults:{ease:'power3.out'}});
 intro.to('.landing',{y:-9,opacity:.65,duration:.44},.18)
 .fromTo('#wipe i',{visibility:'visible',x:0,xPercent:-104},{xPercent:0,duration:.66,stagger:.085,ease:'power3.inOut'},0)
 .set(loader,{visibility:'hidden'},.79)
 .to('#wipe i',{xPercent:104,duration:.72,stagger:.082,ease:'power3.inOut',onComplete:revealPage},.81)
 .from('header .bar',{y:-45,opacity:0,duration:.6},1.05)
 .from('#letterReveal rect',{attr:{y:300},stagger:.073,duration:.63,ease:'power3.inOut',onComplete:()=>{word.removeAttribute('clip-path');mask.remove()}},.99)
 .from('.welcome',{clipPath:'inset(-50% 110% -40% -30%)',duration:.78},1.12)
 .from('.banner,.spark,.flourish',{scale:0,transformOrigin:'center',stagger:.09,duration:.55,ease:'back.out(1.8)'},1.49)
 .from('.people img',{yPercent:62,opacity:0,scale:.92,duration:.93},1.25)
 .from('.tiny i',{opacity:0,y:-35,stagger:.18,duration:.7,ease:'back.out(2)'},1.56)
 .from('.flight',{xPercent:-100,yPercent:60,duration:1.05},1.27)
 .from('.hola,.rays',{opacity:0,scale:.2,stagger:.09,duration:.59,ease:'back.out(2)'},1.71)
 .from('.intro,.watch',{y:25,opacity:0,stagger:.11,duration:.62},1.63);
}
if(html.classList.contains('opening')){
 const startTime=performance.now();
 const art=new Image();art.src='media/study.webp';
 const startAssets=[document.fonts.ready,...all('.people img,.logo img').concat(art).map(i=>i.decode().catch(()=>{}))];
 let finished=0;
 startAssets.forEach(job=>job.then(()=>finished++));
 window.addEventListener('keydown',e=>{if(e.key==='Escape'||e.key==='Tab')skip()},{once:true});
 window.addEventListener('wheel',skip,{once:true,passive:true});
 loader.addEventListener('touchmove',skip,{once:true,passive:true});
 loadTick=setInterval(()=>{
  const p=Math.round(Math.min(94,(performance.now()-startTime)/24,100*finished/startAssets.length));
  $('.runway div').style.width=p+'%';
 },40);
 const delay=ms=>new Promise(r=>setTimeout(r,ms));
 const ready=startAssets;
 Promise.race([Promise.all([...ready,delay(2300)]),delay(3400)]).then(welcome);
}else skip();
gsap.registerPlugin(ScrollTrigger);
let last=0,motionContext;
gsap.ticker.add(t=>{if(!paused&&t-last>.05&&scrollY<innerHeight){wave(t*1000);last=t}});
function setupMotion(){
 motionContext?.revert();
 html.classList.toggle('still',paused);
 const label=paused?'Resume motion':'Pause motion';
 const ctrl=$('#motion');ctrl.title=label;ctrl.setAttribute('aria-label',label);
 ctrl.innerHTML=paused?icon('play'):'<svg viewBox="0 0 20 20"><path d="M7 4v12m6-12v12" stroke-width="3"/></svg>';
 if(paused){skip();return}
 motionContext=gsap.context(()=>{
  const scrub=(sel,props)=>gsap.to(sel,{...props,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:.35}});
  scrub('#headline,.tiny',{y:()=>innerWidth*.075});
  scrub('.flight',{xPercent:55,yPercent:38});
  scrub('.hola',{yPercent:-42,xPercent:24});
  scrub('.people',{scale:1.055,transformOrigin:'center bottom'});
  const show=(sel,props,start='top 95%')=>all(sel).forEach(el=>gsap.from(el,{duration:.82,ease:'power3.out',...props,scrollTrigger:{trigger:el,start,once:true}}));
  show('.enter:not(.screenBlock,.quizWrap,#reels)',{opacity:0,y:34});
  show('.filmbar',{y:14,opacity:0});
  show('.quizWrap',{y:65,rotation:3,opacity:0,scale:.95,ease:'back.out(1.1)'});
  show('.notes,.chalk',{x:40,y:28,opacity:0,rotation:7,delay:.15});
  all('section h2').forEach(el=>gsap.from(el,{clipPath:'inset(0 0 100% 0)',y:14,duration:.76,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 98%',once:true}}));
  for(const [sel,child] of [['#reels','figure'],['.channels','a'],['#filmstrip','button'],['.tracks','details'],['.questions','details']]){
   gsap.from(sel+' '+child,{opacity:0,y:42,rotation:sel==='.posters'?-3:0,stagger:.085,duration:.7,ease:'power3.out',clearProps:'transform,opacity',scrollTrigger:{trigger:sel,start:'top 96%',once:true}})
  }
 })
}
function ctrlMotion(){
 $('#motion').onclick=()=>{paused=!paused;setupMotion()};
 reduced.addEventListener('change',e=>{paused=e.matches;setupMotion()});setupMotion();
}
ctrlMotion();
const links=all('nav a'),sections=links.map(l=>$(l.hash));
const screenSections=all('main section'),titles=['Home','Academy','Courses','Challenge','Videos','Guests','Students','FAQ','Social','Contact'];
let previousAt=-1;
function updateScroll(){
 fitFilm();
 const depth=Math.min(1,Math.max(0,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)));
 $('#progress').style.transform='scaleX('+depth+')';
 $('.upTop').classList.toggle('show',scrollY>innerHeight*.7);
 $('.upTop circle').style.strokeDashoffset=1-depth;
 $('header').classList.toggle('pinned',scrollY>100);
 const at=Math.max(0,screenSections.findLastIndex(el=>el.getBoundingClientRect().top<=innerHeight*.33));
 if(previousAt===at)return;
 previousAt=at;
 const chapter=screenSections[at];
 links.forEach((l,i)=>{
   const active=sections[i]===chapter;
   l.classList.toggle('active',active);
   if(active)l.setAttribute('aria-current','location');else l.removeAttribute('aria-current')
 });
 $('.mobileTrack span').textContent=String(at+1).padStart(2,'0')+' / '+screenSections.length;
 $('.mobileTrack span+span').textContent=titles[at];
 const active=$('nav a.active');
 if(active){$('nav').style.setProperty('--cursor',active.offsetLeft+'px');$('nav').style.setProperty('--length',active.offsetWidth+'px')}
 $('nav').classList.toggle('indicate',!!active);
}
let scheduled=false;
function track(){if(!scheduled){scheduled=true;requestAnimationFrame(()=>{scheduled=false;updateScroll()})}}
addEventListener('resize',()=>{previousAt=-1;track()});document.fonts.ready.then(()=>{previousAt=-1;track()});
addEventListener('scroll',track,{passive:true});updateScroll();
let refreshTimer;
function refreshAtRest(){
 clearTimeout(refreshTimer);
 refreshTimer=setTimeout(()=>{if(ScrollTrigger.isScrolling())refreshAtRest();else{const y=scrollY;ScrollTrigger.refresh();if(Math.abs(scrollY-y)>1&&board.matches(':focus-within'))window.scrollTo({top:y,behavior:'instant'});track()}},260)
}
new ResizeObserver(refreshAtRest).observe($('main'));
document.fonts.ready.then(()=>ScrollTrigger.refresh());

// Keep all three originals visible on desktop. On phones, use a swipeable filmstrip.
const prints=$('.posters'), cards=all('.posters article'),dots=$('.slidesNav'), slideToggle=$('#slideMotion');
const compact=matchMedia('(max-width:740px)');
let slide=0, slideTimer, freeze=false, slideVisible=false,hovered=false, dragging=false;
dots.innerHTML=cards.map((c,i)=>'<button aria-label="Show '+c.querySelector('h3').textContent+'"></button>').join('');
const indicators=all('.slidesNav button');
function markSlide(){
 indicators.forEach((el,i)=>el.setAttribute('aria-pressed',i===slide));
 cards.forEach((el,i)=>el.classList.toggle('current',i===slide))
}
function cycle(){
 clearTimeout(slideTimer);
 const stop=freeze||paused;
 slideToggle.setAttribute('aria-label',stop?'Play guest slideshow':'Pause guest slideshow');
 slideToggle.innerHTML=icon(stop?'play':'pause');
 if(stop||!slideVisible||document.hidden||modal.open||hovered||dragging||prints.matches(':has(:focus-visible)'))return;
 slideTimer=setTimeout(()=>showSlide((slide+1)%cards.length),4700)
}
function showSlide(next,instant=false){
 const old=slide;
 slide=next;markSlide();
 if(compact.matches){
  prints.scrollTo({left:cards[slide].offsetLeft-cards[0].offsetLeft,behavior:paused||instant?'instant':'smooth'})
 }else{
  const rects=cards.map(el=>el.getBoundingClientRect());
  cards.forEach((el,i)=>{el.style.order=(i-slide+cards.length)%cards.length});
  if(!paused&&!instant&&old!==slide)cards.forEach((el,i)=>{
   const x=rects[i].left-el.getBoundingClientRect().left;
   el.animate(Math.abs(x)>rects[i].width*1.65?[{opacity:0,transform:'translateX(35px) rotate(2deg)'},{opacity:1,transform:'none'}]:[{transform:'translateX('+x+'px)'},{transform:'none'}],{duration:720,easing:'cubic-bezier(.2,.75,.24,1)'})
  })
 }
 cycle()
}
indicators.forEach((d,i)=>d.onclick=()=>showSlide(i));
slideToggle.onclick=()=>{
 if(paused){paused=false;freeze=false;setupMotion()}
 else freeze=!freeze;
 cycle()
};
function resetSlides(){cards.forEach(c=>c.style.order='');showSlide(slide,true)}
compact.addEventListener('change',resetSlides);
prints.addEventListener('scroll',()=>{
 if(!compact.matches)return;
 const offset=c=>Math.abs(c.offsetLeft-cards[0].offsetLeft-prints.scrollLeft);
 slide=cards.reduce((k,c,i)=>offset(c)<offset(cards[k])?i:k,0);
 markSlide();cycle()
},{passive:true});
prints.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hovered=true;cycle()}});
prints.addEventListener('pointerleave',()=>{hovered=false;cycle()});
prints.addEventListener('pointerdown',()=>{dragging=true;cycle()});
for(const event of ['pointerup','pointercancel'])window.addEventListener(event,()=>{if(dragging){dragging=false;cycle()}});
prints.addEventListener('focusin',cycle);prints.addEventListener('focusout',()=>setTimeout(cycle));
new IntersectionObserver(entries=>{slideVisible=entries[0].isIntersecting;cycle()},{threshold:0.15}).observe(prints);
new MutationObserver(cycle).observe(modal,{attributes:true,attributeFilter:['open']});
document.addEventListener('visibilitychange',cycle);
$('#motion').addEventListener('click',cycle);reduced.addEventListener('change',cycle);
resetSlides();
