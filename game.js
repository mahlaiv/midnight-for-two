const app=$('app'),base=location.href.split('#')[0],hex=a=>Array.from(a,x=>x.toString(16).padStart(2,'0')).join(''),random=n=>hex(crypto.getRandomValues(new Uint8Array(n))),button=(t,a,c='')=>`<button class="${c}" onclick="${a}">${t}</button>`,gold=(t,a)=>button(t,a,'gold'),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let [room,secret,role]=location.hash.slice(1).split('.'),me=role==='h'?0:1,other=1-me,link=base+'#'+room+'.'+secret+'.g',players=[],clients=[],key,last=0,screen='',timer,ac;
const storage='advent-'+room+me;
let mine=players[me]=JSON.parse(localStorage.getItem(storage)||'null')||{v:0,a:{},id:random(6)},foe=players[other]={v:-1,a:{}};
function sound(freq=440){try{ac??=new AudioContext();ac.resume();let o=ac.createOscillator(),g=ac.createGain();o.frequency.value=freq;o.frequency.exponentialRampToValueAtTime(freq*.48,ac.currentTime+.28);o.connect(g);g.connect(ac.destination);g.gain.setValueAtTime(.12,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.32);o.start();o.stop(ac.currentTime+.34)}catch{}}
document.addEventListener('click',()=>sound(650))
function rules(){alert('12 дверей до півночі. Перемагає власник найбільшої кількості кристалів.\n\n1. Мінігра приносить до 3 додаткових очок сили.\n2. Кинь кубик. Можна ризикнути ще раз, але 1 чи 2 на другому кубику спалять обидва кубики.\n3. Обери закляття потай. Видобуток дає всю силу в кристалах. Крадіжка забирає до твоєї сили у видобувача. Дзеркало відбиває крадіжку.\n4. Хто відстає, обирає наступні двері. Кожні четверті двері подвоюють ставки.\n\nНе закривайте вкладки. Після розриву відкрийте свої попередні адреси. Для гри використовуйте два різні пристрої.')}
const enc=new TextEncoder();
async function send(){
if(!key||!mine.name)return;
let iv=crypto.getRandomValues(new Uint8Array(12)),buf=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,enc.encode(JSON.stringify(mine))),msg=new Uint8Array(12+buf.byteLength);msg.set(iv);msg.set(new Uint8Array(buf),12);
for(let c of clients)if(c.connected)c.publish('winter26/'+room+'/'+me,msg)
}
async function connect(){
key=await crypto.subtle.importKey('raw',enc.encode(secret),'AES-GCM',false,['encrypt','decrypt']);
for(let url of ['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt']){
let c=mqtt.connect(url,{reconnectPeriod:2600,connectTimeout:8000});clients.push(c);
c.on('connect',()=>c.subscribe('winter26/'+room+'/'+other,()=>send()));
c.on('message',async(_,m)=>{try{let data=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:m.slice(0,12)},key,m.slice(12))));
if(!data.name||foe.id&&foe.id!==data.id)return;last=Date.now();if(data.v<=foe.v)return;players[other]=foe=data;send();render()}catch(e){console.warn(e.message)}})}
setInterval(()=>{$('statusText').textContent=Date.now()-last<6500?'● На зв’язку':clients.some(c=>c.connected)?'Чекаємо на суперника…':'З’єднання…';send()},1600);
send()}
function save(){mine.v++;localStorage.setItem(storage,JSON.stringify(mine));send();render()}
function join(){let name=$('nick').value.trim()||(me?'Відьма':'Чаклун');if(!room){location.hash=random(12)+'.'+random(16)+'.h';localStorage.setItem('advent-'+location.hash.slice(1).split('.')[0]+'0',JSON.stringify({...mine,name}));location.reload();return}mine.name=name;save();connect()}
function show(id,html){if(id===screen)return false;screen=id;clearInterval(timer);app.innerHTML=html;scrollTo(0,0);return true}
function panel(tag,title,body){return `<article class=card><small>${tag}</small><h2>${title}</h2>${body}</article>`}
function dial(n=0,center='✦',sub='12 дверей'){return '<div id=dial><div class=core><strong>'+center+'</strong><span>'+sub+'</span></div>'+Array.from({length:12},(_,i)=>{let a=i*Math.PI/6;return `<i class="${i<n?'lit':i===n?'now':''}" style="left:${50+41*Math.sin(a)}%;top:${50-41*Math.cos(a)}%">${i+1}</i>`}).join('')+'</div>'}
async function copy(){try{await navigator.clipboard.writeText(link);$('copy').textContent='Скопійовано ✓'}catch{prompt('Посилання',link)}}
const beast=`<svg class="beast" viewBox="-160 -100 320 210"><defs><linearGradient id="fur" x2="0.3" y2="1"><stop stop-color="#a1fbed"/><stop offset=".45" stop-color="#2e6582"/><stop offset="1" stop-color="#080e2c"/></linearGradient><g id="half"><path fill="#ccab68" d="M12 -28L60 -60 62 -99 71 -68 99 -81 109 -100 108 -76 144 -91 99 -63 144 -61 82 -51 30 -12Z"/><path fill="url(#fur)" d="M0 -55L44 -27 103 -43 61 0 84 45 50 31 58 74 19 55 0 96Z"/><path fill="#06112c" d="M9 12L66 -13 36 24 18 32Z"/><path class="eye" fill="#ffdf74" d="M14 12L50 0 33 16 21 18Z"/><path fill="#d0ffff" d="M8 48L26 43 13 77Z"/><path fill="#57b1bd" d="M0 -46L32 -20 0 21Z"/></g></defs><use href="#half"/><use href="#half" transform="scale(-1 1)"/><path fill="#080f22" d="M-21 32L0 27 21 32 0 50Z"/><path fill="#ffe193" d="M0 -46L9 -23 0 -9 -9 -23Z"/></svg>`;
document.head.insertAdjacentHTML('beforeend',`<style>.beast{background:none;overflow:visible;width:225px;margin:0 auto;animation:float 4s ease-in-out infinite;filter:drop-shadow(0 8px 22px #17d6de88)}.eye{filter:drop-shadow(0 0 6px #ff9400);animation:blink 3.5s infinite}.attack{animation:attack .85s both}.die{display:inline-grid;place-items:center;width:82px;height:82px;border-radius:20px;color:#331d42;font:74px/1 Georgia;background:linear-gradient(135deg,#fffdf0,#ffbf59);box-shadow:0 7px #965338,0 8px 39px #ffb74277;margin:12px;animation:roll .68s cubic-bezier(.2,.7,.15,1)}@keyframes roll{from{transform:perspective(480px) rotateX(600deg) rotateY(400deg) scale(.25)}}@keyframes float{50%{transform:translateY(-7px) rotate(2deg)}}@keyframes blink{49%,53%{opacity:1}51%{opacity:0}}@keyframes attack{0%{transform:scale(.05)}65%{transform:scale(1.65)}100%{transform:scale(1)}}.arena{position:relative;height:295px;overflow:hidden;background:radial-gradient(#234061,#040e22);border-radius:20px;touch-action:none}.orb{position:absolute;width:54px;height:54px;margin:0;font-size:28px;padding:0;background:#07233a;border-radius:50%;transform:translate(-50%,-50%)}.orb:active{transform:translate(-50%,-50%) scale(.9)}.scores{padding:10px 0;font-weight:bold}.scores span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.scores span:last-child{color:#ffabc0}.scores span:first-child{color:#86ffe7}h1{font-size:clamp(34px,10vw,49px)}button em{display:block;font:13px system-ui;opacity:.84;margin-top:4px}</style>`)
function lobby(){
if(!mine.name){show('login',`<article style="margin-top:2vh"><small>Зимова академія • Дуель 1 × 1</small><h1>Проклятий<br>адвент</h1><div style="display:flex;align-items:end">${beast}${leia}</div><div class=card><p>🎄 12 дверей до Нового року. Обхитри суперника, розбуди Крижаного Звіра й забери корону за допомогою той-пуделя Леї!</p><input id=nick maxlength=14 placeholder="Твоє магічне ім’я">${gold(room?'Прийняти виклик':'Створити дуель','join()')}<div class=fine>2 телефони · 12 випробувань · 15–25 хв</div></div></article>`);return}
if(!me){let qr=qrcode(0,'M');qr.addData(link);qr.make();show('invite',beast+panel('Запрошення','Відкрий портал','Нехай суперник відсканує код камерою телефона.'+qr.createSvgTag({scalable:true})+'<button class=gold id=copy onclick="copy()">Копіювати запрошення</button><p class=fine>Залиш цю сторінку відкритою. Дуель почнеться автоматично.</p>'))}
else show('guest',beast+panel('Портал відкрито','Шукаємо суперника…','Обидва телефони мають бути онлайн.'))}
const leia=`<svg class="dog" viewBox="0 0 180 155"><defs><radialGradient id="coat" cx=".42" cy=".35" r=".68"><stop stop-color="#ffcd89"/><stop offset="1" stop-color="#ac512a"/></radialGradient></defs><path d="M60 100Q24 155 91 151T119 99" fill="url(#coat)"/><path d="M58 102Q90 113 122 102L120 120 114 120 131 141 110 148 97 122 58 118Z" fill="#df2645"/><circle cx="89" cy="118" r="8" fill="#ffdc68"/>${[40,140].map(x=>Array.from({length:8},(_,i)=>`<circle cx="${x+11*Math.sin(i*2)}" cy="${55+i*6}" r="16" fill="#9a4624"/>`).join('')).join('')}<ellipse cx="90" cy="71" rx="47" ry="43" fill="url(#coat)"/>${Array.from({length:10},(_,i)=>`<circle cx="${51+i*8.6}" cy="${45+5*Math.cos(i*2)}" r="13" fill="#e79851"/>`).join('')}${[68,112].map(x=>`<circle cx="${x}" cy="70" r="8" fill="#23151c"/><circle cx="${x-2}" cy="67" r="3" fill="white"/>`).join('')}<ellipse cx="90" cy="94" rx="8" ry="12" fill="#ff7685"/><ellipse cx="90" cy="88" rx="24" ry="12" fill="#ffcf91"/><ellipse cx="90" cy="83" rx="10" ry="7" fill="#27151a"/><path d="M43 38Q67 -18 133 12L153 40 115 23 131 42Z" fill="#e32c44"/><path d="M46 40Q89 27 131 43" stroke="#fff8ea" stroke-linecap="round" stroke-width="16" fill="none"/><circle cx="153" cy="40" r="11" fill="white"/></svg>`
document.head.insertAdjacentHTML('beforeend',`<style>.dog{background:none;width:118px;margin:0 auto;animation:float 2s infinite;filter:drop-shadow(0 0 16px #ffba5644)}header{margin-top:15px}body:before{content:"";position:absolute;top:-2px;left:0;right:0;height:12px;background:radial-gradient(circle at 10px 4px,#fff 1px,#ffc34d 4px,transparent 6px),radial-gradient(circle at 42px 4px,#fff 1px,#ff3e66 4px,transparent 6px),radial-gradient(circle at 74px 4px,#fff 1px,#41fbd9 4px,transparent 6px);background-size:96px 12px;filter:drop-shadow(0 3px 7px #ffb84b);animation:blink 5s infinite}</style>`)
const games=['Лавина подарунків','Руни на снігу','Контрабанда мандаринів','Зупини опівніч','Тост під прикриттям','Сліди Леї','Полювання на Звіра','Аукціон бажань'];
const words=['Поїздка в Карпати|Мандарин|Шампанське|Сніговик','Поцілунок|Гірлянда|Олів’є|Подарунок','Санки|Глінтвейн|Хуртовина|Ковзани','Камін|Хлопавка|Омела|Імбирний пряник','Ялинка|Феєрверк|Рукавиці|Какао','Сніжинка|Каток|Серпантин|Зорепад'];
let round,points,prefix,type,phase;
function val(i,k){return players[i].a[round+k]}
function act(k,v){if(val(me,k)!==undefined)return;mine.a[round+k]=v;save()}
function seed(k){let x=9;for(let c of room+':'+round+k)x=Math.imul(x^c.charCodeAt(),16777619);return x>>>0}
function waitFor(k){return panel('Вибір зафіксовано','Хід суперника',leia+'<p>Лея охороняє твій секрет…</p>')}
function present(k,html){return show(round+k,prefix+html)}
function dice(){return crypto.getRandomValues(new Uint16Array(1))[0]%6+1}
function roll(again=false){let d=dice();sound(155);act(again?'extra':'die',d)}
function die(x){return '<span class=die>'+String.fromCodePoint(9855+x)+'</span>'}
function power(i){let d=val(i,'die'),e=val(i,'extra'),bonus=bonusOf(i);return bonus+(e&&e<=2?(val(i,'rescue')?d:0):d+(e||0))}
function bonusOf(i){let a=val(i,'play'),b=val(1-i,'play');if(type===2)return i===round%2?(a===b?0:3):(a===b?3:0);if(type===4)return i===round%2?(b===val(i,'word')?0:3):(a===val(1-i,'word')?3:0);if(type===7)return a>b?6-a:a===b?1:0;return a}
function outcome(){
let s=[val(0,'spell'),val(1,'spell')],p=[power(0),power(1)],mult=round%4===3?2:1,res=points.slice();
for(let i of [0,1])if(s[i]===0)res[i]+=p[i]*mult;else if(s[i]===2)res[i]+=2*mult;
for(let i of [0,1])if(s[i]===1){let j=1-i;if(s[j]===1){res[i]+=Math.max(0,p[i]-p[j])*mult;continue}let victim=s[j]===2?i:j,t=Math.min(res[victim],p[i]*mult);res[victim]-=t;res[1-victim]+=t}return res}
function scores(p){return '<div class="row scores">'+[me,other].map(i=>'<span>'+esc(players[i].name)+'  '+p[i]+' ♦</span>').join(' ⚔ ')+'</div>'}
function render(){
if(!mine.name||!foe.name)return lobby();
points=[8,8];let used=[];
for(round=0;round<12;round++){
let boss=round%4===3,picker=points[0]===points[1]?round%2:points[0]<points[1]?0:1;
prefix=scores(points)+'<div class=fine>Двері '+(round+1)+' / 12 '+(boss?' • 🔥 Подвійна ставка':' • ❄ Зимова академія')+'</div>';
let pool=[0,1,2,3,4,5,7].filter(x=>!used.slice(-3).includes(x));let a=pool.splice(seed('a')%pool.length,1)[0],b=pool[seed('b')%pool.length];
type=boss?6:val(picker,'door');
if(type===undefined){present('board','<div class=compact>'+dial(round,'🎄','До півночі')+'</div>'+panel('Магічна розвилка',picker===me?'Які двері відчиниш?':'Вибір суперника',picker===me?[a,b].map((x,i)=>button(['🗝 Срібні','🗝 Золоті'][i]+'<em>'+games[x]+'</em>',"act('door',"+x+")")).join(''):'<p>'+games[a]+' чи '+games[b]+'?</p>'+leia));return}
used.push(type);
if(val(me,'play')===undefined){mini();return}
if(val(other,'play')===undefined){present('waiting',waitFor());return}
let d=val(me,'die'),e=val(me,'extra'),bonus=bonusOf(me),hint=type===4?'Слово — '+words[round%6].split('|')[val(round%2,'word')]:type===2?'Мандарин у схованці № '+(val(round%2,'play')+1):type===7?'Ставки '+val(me,'play')+' проти '+val(other,'play'):'';
let summary='<p>'+hint+'<br>Бонус сили <b>+'+bonus+'</b> • Суперник +'+bonusOf(other)+'</p>';
if(!d){present('dice',panel(games[type],'Кубик долі',summary+die(6)+gold('Кинути кубик','roll()')));return}
if(e===undefined){present('risk',panel('Азарт','Забрати чи ризикнути?',die(d)+summary+gold('Залишити '+(bonus+d)+' сили',"act('extra',0)")+button('Ще один кубик','roll(true)')+'<p class=fine>3–6 додаються. На 1 чи 2 обидва кубики згорять. Бонус збережеться.</p>'));return}
let canSave=!Object.keys(mine.a).some(k=>k.endsWith('rescue')&&mine.a[k]);
if(e&&e<=2&&canSave&&val(me,'rescue')===undefined){present('save',panel('Один раз за партію','Лея рятує кидок!',leia+die(e)+gold('🐾 Повернути перший кубик (+'+d+')',"act('rescue',1)")+button('Зберегти порятунок',"act('rescue',0)")));return}
if(val(me,'spell')===undefined){present('spell',panel(boss?'Подвійна ставка ×2':'Таємний хід','Твоя сила • '+power(me),die(d)+(e?die(e):'')+(e&&e<=2?'<p>Кубики згоріли. '+(val(me,'rescue')?'Лея повернула перший!':'')+'</p>':'')+button('💎 Видобуток<em>Додай свою силу до скарбниці</em>',"act('spell',0)")+button('🦊 Крадіжка<em>Вкради на суму сили. Два злодії? Сильніший отримує різницю з банку.</em>',"act('spell',1)")+button('🪞 Дзеркало<em>+2 і поверни крадіжку проти злодія</em>',"act('spell',2)")));return}
if(val(other,'spell')===undefined){present('spwait',waitFor());return}
let next=outcome();
if(!val(me,'ready')||!val(other,'ready')){
let spells=['💎 Видобуток','🦊 Крадіжка','🪞 Дзеркало'];
if(present('result'+!!val(me,'ready'),panel('Закляття розкрито',next[me]>next[other]?'Ти попереду!':next[me]===next[other]?'Нічия!':'Час для реваншу',[me,other].map(i=>'<p>'+esc(players[i].name)+' • '+spells[val(i,'spell')]+' ('+power(i)+')<br><b>'+points[i]+' → '+next[i]+' ♦</b></p>').join('')+(val(me,'ready')?'Чекаємо на суперника…':gold(round===11?'Зустріти Новий рік':'Наступні двері →',"act('ready',1)"))))){burst();sound(880)}return}
points=next
}
if(show('end',scores(points)+leia+panel('З Новим роком!','👑 '+(points[me]===points[other]?'Дві корони':esc(players[points[0]>points[1]?0:1].name)),'<p>Лея розірвала прокляття! Переможець загадує бажання для двох. Скріпіть угоду обіймами.</p>'+gold('Нова дуель','location.href=base')))){timer=setInterval(()=>{burst(w*(.2+rand()*.6),h*(.12+rand()*.45));sound(450+rand()*500)},1150);burst()}
}
function mini(){if(screen===round+"active")return;
let tag='Випробування '+(round+1),title=games[type],lead=round%2===me,opts=(arr,k='play')=>arr.map((x,i)=>button(x,"act('"+k+"',"+i+")")).join('');
if(type===2){present('orange'+val(other,'play'),panel(tag,title,'<div style="font-size:54px">🍊</div><p>'+(lead?'Сховай чарівний мандарин. Назви супернику схованку вголос. Можна брехати!':'Спитай, де мандарин. Суперник може блефувати. Вгадай схованку!')+'</p>'+(lead||val(other,'play')!==undefined?opts(['🎁 Під ялинкою','🧦 У шкарпетці','⛄ У сніговику']):'Чекай, поки його сховають…')+'<p class=fine>Хто перехитрить іншого, отримує +3 сили.</p>'));return}
if(type===4){
let arr=words[round%6].split('|');
if(lead&&val(me,'word')===undefined)act('word',Math.floor(rand()*4))
else if(lead)present('toast',panel(tag,title,'<p>Таємне слово</p><h2>'+arr[val(me,'word')]+'</h2><p>Виголоси вголос новорічний тост із чотирьох речень. Вплети всі чотири слова, замаскувавши таємне.</p>'+arr.join(' • ')+gold('Тост виголошено',"act('play',0)")))
else present('guess'+val(other,'play'),panel(tag,title,'<p>Слухай тост. Яке слово суперник намагається замаскувати? Вгадай і забери +3. Помилишся — бонус у суперника.</p>'+(val(other,'play')===undefined?'🥂 Дочекайся кінця тосту…':opts(arr))));return}
if(type===7){present('bid',panel(tag,title,leia+'<p>Лея принесла 6 одиниць сили. Зробіть таємні ставки. Вища ставка виграє решту сили, нижча — нічого. Нічия дає обом +1.</p><div class=grid>'+opts([0,1,2,3,4,5].map(x=>'Ставка '+x+'<em>Виграш +'+(6-x)+'</em>'))+'</div>'));return}
let desc={0:'Лови подарунки 🎁 і мандарини 🍊. Бомби 💣 забирають 2 улови. Кожні 3 улови дають +1 сили.',1:'Запам’ятай послідовність новорічних рун і повтори її. Кожні дві правильні руни дають +1 сили.',3:'Зупини стрілку в золотому центрі тричі. Кожне влучання дає +1 сили.',5:'Лея пробіжить по снігу. Запам’ятай усі шість слідів по порядку. Кожна пара правильних кроків дає +1 сили.',6:'Звір прорвався крізь поле! Розбий 9 крижаних печаток ❄. Не чіпай прокляті черепи 💀, вони забирають 2 влучання. Кожні 3 печатки дають +1 сили.'}
present('intro',panel(tag,title,type===6?'<div class=attack>'+beast+'</div>':'<div style="font-size:58px">'+({0:'🎁',1:'🔮',3:'⏳',5:leia})[type]+'</div>')+'<div class=card><p>'+desc[type]+'</p>'+gold('Почати','startMini()')+'</div>')
}
let hit=0,step=0,pos=0,seq=[],active=false;
function done(){active=false;clearInterval(timer);act('play',Math.min(3,hit))}
function startMini(){
hit=step=0;active=true;present('active',panel(games[type],'✦ <span id=count>0</span> ✦','<div id=zone></div>'));let z=$('zone'),c=$('count'),t=performance.now();
if(type===3){
z.innerHTML='<div class=track style="background:linear-gradient(90deg,#294767 39%,#fc5 39% 61%,#294767 61%)"><div id=pin></div></div>'+gold('Стоп!',"stopPin()");timer=setInterval(()=>{pos=50+48*Math.sin((performance.now()-t)*(.003+step*.001));$('pin').style.left=pos+'%'},16);return}
if(type===1||type===5){
let icons=type===1?['🎄','🔔','🎁','⭐']:['↖','↗','↙','↘'];seq=Array.from({length:6},(_,i)=>seed('seq'+i)%4);
z.innerHTML='<div class=grid>'+icons.map((x,i)=>button(x,'tap('+i+')')).join('')+'</div>';let bs=z.querySelectorAll('button');active=false;let i=-1;timer=setInterval(()=>{bs.forEach((b,k)=>{b.className='';b.textContent=icons[k]});if(++i===12){clearInterval(timer);active=true;c.textContent='Повтори';return}if(i%2===0){let n=seq[i/2];bs[n].className='gold';if(type===5)bs[n].textContent='🐾';sound(400+n*100);c.textContent=i/2+1+' / 6'}},360);return}
z.innerHTML='<div class=arena id=arena></div>';let arena=$('arena'),items=[],boss=type===6;timer=setInterval(()=>{let elapsed=performance.now()-t;c.textContent=Math.ceil((12000-elapsed)/1000)+' с · '+hit+' / 9';if(elapsed>=12000||hit>=9){hit=Math.floor(hit/3);done();return}
if(elapsed>step*440){let bad=step%4===seed('bad'+Math.floor(step/4))%4,b=document.createElement('button');b.className='orb';b.textContent=bad?(boss?'💀':'💣'):boss?'❄':step%2?'🍊':'🎁';b.onpointerdown=()=>{if(!b.isConnected)return;b.remove();hit=Math.max(0,hit+(bad?-2:1));sound(bad?120:970);if(!bad&&hit%3===0)burst()};arena.append(b);items.push({b,x:15+seed('x'+step)%70,start:elapsed});step++}
items=items.filter(({b,x,start})=>{let age=(elapsed-start)/(boss?1390:1890);if(age>=1)b.remove();b.style.top=(boss?110-120*age:age*120-10)+'%';b.style.left=(x+7*Math.sin(age*7))+'%';return b.isConnected})},25)}
function tap(i){if(!active)return;let yes=seq[step++]===i;if(yes)hit++;$('count').textContent=(yes?'✓ ':'× ')+step+' / 6';if(step===6){hit=Math.floor(hit/2);done()}}
function stopPin(){if(!active)return;let yes=Math.abs(pos-50)<=11;if(yes)hit++;$('count').textContent=(yes?'✓ ':'× ')+ ++step+' / 3';if(step===3)done()}
render();if(room&&mine.name)connect()


