const app=$('app'),base=location.href.split('#')[0],hex=a=>Array.from(a,x=>x.toString(16).padStart(2,'0')).join(''),random=n=>hex(crypto.getRandomValues(new Uint8Array(n))),button=(t,a,c='')=>`<button class="${c}" onclick="${a}">${t}</button>`,gold=(t,a)=>button(t,a,'gold'),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let [room,secret,role]=location.hash.slice(1).split('.'),me=role==='h'?0:1,other=1-me,link=base+'#'+room+'.'+secret+'.g',players=[],clients=[],key,last=0,screen='',timer,ac;
const storage='party-'+room+me;
let mine=players[me]=JSON.parse(localStorage.getItem(storage)||'null')||{v:0,a:{},id:random(6)},foe=players[other]={v:-1,a:{}};
function sound(freq=440){try{ac??=new AudioContext();ac.resume();let o=ac.createOscillator(),g=ac.createGain();o.frequency.value=freq;o.frequency.exponentialRampToValueAtTime(freq*.48,ac.currentTime+.28);o.connect(g);g.connect(ac.destination);g.gain.setValueAtTime(.12,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.32);o.start();o.stop(ac.currentTime+.34)}catch{}}
document.addEventListener('click',()=>sound(650))
const enc=new TextEncoder();
async function send(){
if(!key||!mine.name)return;
let iv=crypto.getRandomValues(new Uint8Array(12)),buf=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,enc.encode(JSON.stringify(mine))),msg=new Uint8Array(12+buf.byteLength);msg.set(iv);msg.set(new Uint8Array(buf),12);
for(let c of clients)if(c.connected)c.publish('leya27/'+room+'/'+me,msg)
}
async function connect(){
key=await crypto.subtle.importKey('raw',enc.encode(secret),'AES-GCM',false,['encrypt','decrypt']);
for(let url of ['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt']){
let c=mqtt.connect(url,{reconnectPeriod:2600,connectTimeout:8000});clients.push(c);
c.on('connect',()=>c.subscribe('leya27/'+room+'/'+other,()=>send()));
c.on('message',async(_,m)=>{try{let data=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:m.slice(0,12)},key,m.slice(12))));
if(!data.name||foe.id&&foe.id!==data.id)return;last=Date.now();if(data.v<=foe.v)return;players[other]=foe=data;send();render()}catch(e){console.warn(e.message)}})}
setInterval(()=>{$('statusText').textContent=Date.now()-last<6500?'● Разом':clients.some(c=>c.connected)?'Онлайн':'З’єднання…';send()},1600);
send()}
function save(){mine.v++;localStorage.setItem(storage,JSON.stringify(mine));send();render()}
function join(){let name=$('nick').value.trim()||(me?'Мандаринка':'Пряник');if(!room){location.hash=random(12)+'.'+random(16)+'.h';localStorage.setItem('party-'+location.hash.slice(1).split('.')[0]+'0',JSON.stringify({...mine,name}));location.reload();return}mine.name=name;save();connect()}
function show(id,html){if(id===screen)return false;screen=id;clearInterval(timer);app.innerHTML=html;scrollTo(0,0);return true}
async function copy(){try{await navigator.clipboard.writeText(link);$('copy').textContent='Скопійовано ✓'}catch{prompt('Посилання',link)}}
const leia=`<svg class="dog" viewBox="0 0 180 155"><defs><radialGradient id="coat" cx=".42" cy=".35" r=".68"><stop stop-color="#ffcd89"/><stop offset="1" stop-color="#ac512a"/></radialGradient></defs><path d="M60 100Q24 155 91 151T119 99" fill="url(#coat)"/><path d="M58 102Q90 113 122 102L120 120 114 120 131 141 110 148 97 122 58 118Z" fill="#df2645"/><circle cx="89" cy="118" r="8" fill="#ffdc68"/>${[40,140].map(x=>Array.from({length:8},(_,i)=>`<circle cx="${x+11*Math.sin(i*2)}" cy="${55+i*6}" r="16" fill="#9a4624"/>`).join('')).join('')}<ellipse cx="90" cy="71" rx="47" ry="43" fill="url(#coat)"/>${Array.from({length:10},(_,i)=>`<circle cx="${51+i*8.6}" cy="${45+5*Math.cos(i*2)}" r="13" fill="#e79851"/>`).join('')}${[68,112].map(x=>`<circle cx="${x}" cy="70" r="8" fill="#23151c"/><circle cx="${x-2}" cy="67" r="3" fill="white"/>`).join('')}<ellipse cx="90" cy="94" rx="8" ry="12" fill="#ff7685"/><ellipse cx="90" cy="88" rx="24" ry="12" fill="#ffcf91"/><ellipse cx="90" cy="83" rx="10" ry="7" fill="#27151a"/><path d="M43 38Q67 -18 133 12L153 40 115 23 131 42Z" fill="#e32c44"/><path d="M46 40Q89 27 131 43" stroke="#fff8ea" stroke-linecap="round" stroke-width="16" fill="none"/><circle cx="153" cy="40" r="11" fill="white"/></svg>`

window.thump=i=>sound(240-i*32)
const goal=10,btn=button,go=gold,card=(tag,title,body)=>`<section class=ticket><span class=tag>${tag}</span><h2>${title}</h2>${body}</section>`,para=x=>'<p>'+x+'</p>',note=x=>'<p class=hint>'+x+'</p>',nameOf=i=>esc(players[i].name);
function help(){alert('Збери 10 подарунків 🎁\n\nКидайте кубик по черзі. Обидва грають у кожній зупинці. На екрані буде одне завдання й підказка, як виграти.\n\nЗа перемогу — подарунок. Золотий раунд дає два. Одночасно набрали 10? Виграє найбільша кількість. За рівності буде суперфінал.\n\nТримайте телефони поруч, не показуйте таємні відповіді. Якщо зв’язок зник, оновіть обидві вкладки.')}
function lobby(){
if(!mine.name){show('start',`<div class=logo>LEYA <span>PARTY</span></div><div class=strap>Битва за Новий рік</div><div class=hero>${town()}${leia}</div>`+card(room?'Тебе кличуть у гру':'Шоу для двох','Хто першим збере 10 🎁?',para('Кидайте кубик, малюйте пальцем і ловіть одне одного на брехні.')+'<input id=nick placeholder="Твоє ім’я" maxlength=14 autocomplete=off>'+go(room?'Я в грі!':'Почати вечірку','join()')+note(room?'Після входу обидва побачите поле.':'Далі з’явиться QR-код для другого телефона.')));return}
if(me){show('guest',card('З’єднуємо телефони','Де мій напарник?',leia+para('Залиште сторінку з QR-кодом відкритою на першому телефоні.')));return}
let qr=qrcode(0,'M');qr.addData(link);qr.make();show('invite',card('Другий телефон','Скануй камерою',para('Або надішли посилання. Поле відкриється автоматично.')+'<div class=qr>'+qr.createSvgTag({scalable:true})+'</div><button id=copy class=gold onclick="copy()">Скопіювати запрошення</button>'+note('Не закривай цю сторінку.')))}
const titles=['Читаю думки','Лея на санях','Каракулі','Тиха північ','Фейк року','Кіно без слів','Солодкий ризик','Де мандаринка?','Мем без слів','Секретний обмін','Снігова дуель','Спільні плани'],symbols=['💞','🛷','🎨','⏰','📰','🎭','🎰','🍊','🤪','🎁','⛄','💌'];
let r,turn,pos,score,deck,kind,prize,prefix,animating=false,ongoing=false;
const get=(i,k)=>players[i].a[r+':'+k],my=k=>get(me,k),their=k=>get(other,k);
function put(k,v){if(my(k)!==undefined)return;mine.a[r+':'+k]=v;save()}
function hash(key){let z=31337;for(let c of room+'_'+r+'_'+key)z=Math.imul(z^c.charCodeAt(),16777619);return z>>>0}
function pick(arr,k){return arr[hash(k)%arr.length]}
function page(k,body){return show(r+'-'+k,prefix+body)}
function bar(){return '<div class=score>'+[me,other].map(i=>`<div style="border-color:${i?'#ff839a':'#7df5da'}"><strong>${score[i]} 🎁</strong><label>${i?'🔴':'🟢'} ${i===me?'Ти':nameOf(i)}</label><div class=bar>${list(10,j=>'<i class="'+(j<score[i]?'full':'')+'"></i>')}</div></div>`).join('')+'</div>'}
function waitMsg(msg='Другий гравець завершує хід'){page('wait'+msg,card('Лея на зв’язку',msg,leia+note('Щойно ви обоє будете готові, гра продовжиться.')))}
function launch(){put('roll',1+Math.floor(rand()*6))}
function board(){return '<div class=board>'+town(true,pos,deck.map(i=>symbols[i]))+'<div class=center>'+leia+'</div></div>'}
function move(n){
animating=true;let current=r;let path=pos[turn];page('roll',board()+'<div id=toss style="height:172px;margin-top:-46px;position:relative"></div><h3 id=step>Кубик летить…</h3>');window.toss($('toss'),n);
setTimeout(()=>{let j=0;$('step').textContent='Випало '+n+'!';let walk=setInterval(()=>{let a=coords[(path+j)%12],b=coords[(path+j+1)%12],el=$('pawn'+turn),st=performance.now();sound(300+j*63);function hop(t){let p=Math.min(1,(t-st)/200);el.setAttribute('transform','translate('+(a[0]+(b[0]-a[0])*p+(turn?10:-10))+' '+(a[1]+(b[1]-a[1])*p-17-24*Math.sin(p*pi))+')');if(p<1)requestAnimationFrame(hop)}requestAnimationFrame(hop);
if(++j===n){clearInterval(walk);setTimeout(()=>{mine.a[current+':seen']=1;localStorage.setItem(storage,JSON.stringify(mine));animating=false;render()},490)}},225)},1800)}
function render(){
if(animating||ongoing)return;
if(!mine.name||!foe.name)return lobby();
score=[0,0];pos=[0,0];let used=[];
for(r=0;;r++){
turn=r%2;let tie=Math.min(...score)>=goal&&score[0]===score[1];
if(Math.max(...score)>=goal&&!tie){endGame();return}
if(used.length===12)used=[];
let pool=titles.map((_,i)=>i).filter(i=>!used.includes(i));
if(r%4===2)pool=pool.filter(i=>i!==6&&i!==9).length?pool.filter(i=>i!==6&&i!==9):pool;if(r===0)pool=[0,1,2,3,7,11];if(r===1)pool=[2,4,5,8].filter(i=>!used.includes(i));
deck=[];while(deck.length<12){let set=pool.slice();while(set.length)deck.push(set.splice(hash('tile'+deck.length)%set.length,1)[0])}
let n=get(turn,'roll');prefix=bar();prize=tie?1:r%4===2?2:1;
if(!n&&!tie){page('board','<div class=banner>Хід '+(r+1)+' • '+(turn===me?'Твоя черга':nameOf(turn)+' кидає кубик')+'</div>'+board()+card('Мета • 10 подарунків',turn===me?'Кидай кубик!':'Дивись на поле',turn===me?go('Кинути кубик 🎲','launch()')+note('Кубик обере гру для вас обох. За перемогу — 🎁.') :para('Зараз '+nameOf(turn)+' кине кубик. Твоє завдання з’явиться автоматично.')));return}
if(!tie&&!my('seen')){move(n);return}
pos[turn]=(pos[turn]+(n||0))%12;kind=tie?3:deck[pos[turn]];used.push(kind);
prefix=bar()+'<div class=banner>'+symbols[kind]+' '+titles[kind]+' • '+(tie?'Суперфінал':kind===6||kind===9?'Сюрприз':prize===2?'Золотий раунд ×2':'Раунд '+(r+1))+'</div>';
if(my('ans')===undefined){play();return}
if(their('ans')===undefined){waitMsg();return}
let [gain,story]=result();
for(let i=0;i<2;i++)score[i]+=gain[i];
if(!my('ok')||!their('ok')){
prefix=bar();
let label=gain[me]===gain[other]?(gain[me]?'Подарунки обом!':'Цього разу нічия'):gain[me]>gain[other]?'Ти перемагаєш!':nameOf(other)+' виграє!';
if(page('summary'+!!my('ok'),card(titles[kind],label,'<div class=pack>'+list(gain[me],j=>'<span style="animation-delay:'+j*.13+'s">🎁</span>')+'</div><h3>Ти +'+gain[me]+' &nbsp; · &nbsp; '+nameOf(other)+' +'+gain[other]+'</h3>'+story+(my('ok')?note('Ще мить, '+nameOf(other)+' дивиться результат…'):go(Math.max(...score)>=goal?'До фіналу →':'Далі →',"put('ok',1)"))))&&!my('ok')){if(gain[me])burst();sound(gain[me]?970:330)}return}
}}
function endGame(){let champ=score[0]>score[1]?0:1;if(show('end',bar()+'<div class=logo>УРА!</div><div class=hero>'+town()+leia+'</div>'+card('З Новим роком!',champ===me?'Перемога за тобою!':'Перемагає '+nameOf(champ)+'!',para('Лея присуджує переможцю право обрати перше побачення нового року.')+go('Нова вечірка','location.href=base')+highlights()))){burst();timer=setInterval(()=>burst(w*(.2+rand()*.6),h*(.15+rand()*.5)),1200)}}
const topics=[
['Що я зроблю, якщо Лея заговорить опівночі?','Зніму відео','Спитаю, хто її улюбленець','Виллю шампанське','Попрошу не видавати мої секрети'],
['Якщо я застрягну в ліфті із Сантою, я…','Попрошу грошей','Зроблю селфі','Приміряю бороду','Спитаю про список нечемних'],
['За що мене виженуть із новорічного шоу?','З’їм реквізит','Засну в прямому ефірі','Заспіваю без дозволу','Заберу додому ведучу Лею'],
['Моя таємна суперсила на вечірці?','Їсти без зупинки','Зникати без прощання','Псувати спільні фото','Вмикати караоке'],
['Що я подарую Леї, якщо стану мільярдером?','Особистого кухаря','Острів','Власний літак','Армію іграшок']];
const plans=[['Моє ідеальне перше побачення року?','Спа на двох','Кіно під ковдрою','Гори та чан','Спонтанна поїздка'],['Який подарунок зараз мене найбільше потішить?','Сніданок у ліжко','Довгий масаж','Квитки у подорож','Поцілунок просто зараз'],['Що я хочу спробувати разом?','Курс танців','Ніч у наметі','Ліпити посуд','Зняти короткий фільм']];
const prompts={
2:['Лея на лижах','Санта у ванні','Ялинка на побаченні','Сніговик у спортзалі','Мандарин за кермом','Лея за діджейським пультом','Подарунок із зубами','Олень у капцях','Пес у космосі','Санта в заторі','Ялинка на пляжі','Сніговик у сауні'],
5:['Пінгвін крадеться до холодильника','Лея вперше бачить сніг','Санта застряг у димарі','Сніговик тане','Хтось відкриває шампанське зубами','Олень на слизькому льоду','Я намагаюся не заснути до півночі','Кіт падає з ялинки','Лея просить останній шматочок','Намагаюся запакувати живого кота'],
8:['Лея викрала вечерю','Після вечірки прокидаюсь у ванні','Поцілунок під феєрверками','Санта запізнився на потяг','Сніговик замовив піцу','Лея закохалась у сусідського пса','Гроші зникли після шопінгу','Лечу на море замість роботи','Олень заснув за кермом','Ялинка спалахнула від гірлянди']};
const emojis='🐩 🥩 🥳 🛁 💤 🎅 🚆 ⏰ 💋 🎆 🍕 ⛄ 💕 🐕 💸 🛒 🌴 ✈️ 💼 🦌 🚗 🔥 🎄 💡 😱 😂 🤫 🍾'.split(' ');
function task(i){return prompts[kind][(hash('secret')+i*3)%prompts[kind].length]}
function choices(i){let right=task(i),pool=prompts[kind].filter(x=>x!==right),arr=[];for(let j=0;j<3;j++)arr.push(pool.splice(hash('fake'+i+j)%pool.length,1)[0]);arr.splice(hash('order'+i)%4,0,right);return arr}
function topic(){return pick(kind===0?topics:plans,'topic')}
function select(arr,k){return arr.map((x,i)=>btn(esc(x),"put('"+k+"',"+i+")")).join('')}
function submit(x){ongoing=false;clearInterval(timer);put('ans',x)}
function clue(x){ongoing=false;put('clue',x)}
function guessPanel(content){page('guess',card('Вгадай • '+prize+' 🎁','Що показує '+nameOf(other)+'?',content+select(choices(other),'ans')))}
function play(){
let clueMe=my('clue'),clueThem=their('clue'),tag='Нагорода • '+prize+' 🎁',intro=(title,desc,fn='startAction()')=>page('intro',card(tag,title,para(desc)+go('Почати',fn)));
switch(kind){
case 0:case 11:{
let [q,...arr]=topic();
if(clueMe===undefined)page('self',card('1 / 2 • Обери для себе',q,note('Не показуй свій вибір. Далі вгадаєш відповідь іншого.')+select(arr,'clue')));
else page('predict',card('2 / 2 • Вгадай за '+prize+' 🎁','Що обирає '+nameOf(other)+'?',para(q)+select(arr,'ans')));break}
case 1:intro('Лови подарунки!',leia+'Води Лею пальцем ліворуч і праворуч. Лови 🎁, ухиляйся від 💣. Бомба забирає один улов. За 15 секунд треба зловити більше за суперника.');break;
case 2:if(clueMe===undefined){if(page('draw',card('Намалюй пальцем',task(me),note('Без літер! Потім вгадаєш малюнок іншого за '+prize+' 🎁.')+'<canvas id=pad width=600 height=420></canvas><div class=row>'+btn('Стерти','wipe()')+go('Надіслати','sendArt()')+'</div><div id=warn></div>')))drawPad()}
else if(!clueThem)waitMsg('Ще кілька штрихів…');else guessPanel(sketch(clueThem));break;
case 3:intro('Відчуй 5 секунд','Після старту рахуй подумки. Натисни «Стоп», коли мине 5 секунд. Виграє найближчий час.');break;
case 4:if(!clueMe)page('write',card('Газета Леї','Де тут брехня?',para('Напиши два короткі факти про себе. Інший гравець шукатиме вигадку.')+'<label>Правда<input maxlength=85 id=truth placeholder="Я колись заснув у кіно"></label><label>Вигадка<input maxlength=85 id=lie placeholder="Я їв корм Леї"></label><div id=warn></div>'+go('Перемішати й надіслати','sendNews()')))
else if(!clueThem)waitMsg('Редакція готує новини…');else page('news',card(tag,'Що з цього вигадка?',para('Автор — '+nameOf(other))+select(news(other),'ans')));break;
case 5:{
let actor=get(turn,'performed')?1-turn:turn;
if(my('performed')&&!their('performed'))page('audience',card('Зміна ролей','Тепер дивись на '+nameOf(other),leia+para('Запам’ятай сценку. Щойно вона закінчиться, обери відповідь.')));else if(my('performed'))guessPanel('<div class=big>🎭</div>')
else if(actor===me)page('act',card('Покажи без слів',task(me),para('Відклади телефон і зіграй сцену. Коли закінчиш, натисни кнопку.')+go('Готово, показано!',"put('performed',1)")))
else if(their('performed'))guessPanel(para('Вгадай, що це було.'))
else page('watch',card('Пантоміма','Дивись на '+nameOf(other),leia+para('Зараз буде сценка без слів. Потім твоя черга показувати.')));break}
case 6:page('risk',card('Вибір за тобою','Один чи три?', '<div class=big>🎁</div>'+para('Забери один подарунок або обери коробку. В одній — три подарунки, у двох інших — сніг.')+go('Забрати 1 🎁','submit(0)')+'<div class=row>'+[1,2,3].map(j=>btn(['','🟥','🟦','🟩'][j],'submit('+j+')','pick')).join('')+'</div>'));break;
case 7:intro('Не загуби мандаринку','Запам’ятай, де лежить 🍊. Стеж за коробками, поки Лея їх міняє місцями. Вгадай потрібну коробку.');break;
case 8:if(!clueMe){if(page('emoji',card('Зашифруй трьома емодзі',task(me),'<div id=phrase class=paper>＋ ＋ ＋</div><div style="display:grid;grid-template-columns:repeat(7,1fr)">'+emojis.map((x,i)=>'<button style="padding:5px 0;font-size:22px;box-shadow:none;border:none;margin:0" onclick="addIcon('+i+')">'+x+'</button>').join('')+'</div><div class=row>'+btn('Стерти','addIcon(-1)')+go('Надіслати','sendIcons()')+'</div>')))icons=[]}
else if(!clueThem)waitMsg('Мем ще монтується…');else guessPanel('<div style="font-size:40px">'+esc(clueThem)+'</div>');break;
case 9:if(clueMe===undefined)page('boxes',card('Секретний обмін','Обери пакунок',leia+para('У кожному від 1 до 3 подарунків. Потім зможеш запропонувати обмін.')+'<div class=row>'+['🧧','🎁','🛍️'].map((x,i)=>btn(x,"put('clue',"+i+")",'pick')).join('')+'</div>'))
else page('swap',card('Пакунки закриті','Міняємося?',para('Підказка Леї про твій пакунок: '+(box(me)>1?'важкенький!':'майже невагомий.'))+note('Обмін буде, тільки якщо обоє скажуть «так».')+go('Залишити собі','submit(0)')+btn('Так, обмінятися','submit(1)')));break;
case 10:intro('Снігова дуель','Торкнися сніговика ⛄, щойно він з’явиться. Хто швидше, той виграє. Ранній дотик — промах!');break
}}
let icons=[];
function addIcon(i){if(i<0)icons.pop();else if(icons.length<3)icons.push(emojis[i]);$('phrase').textContent=icons.join(' ')+' ＋'.repeat(3-icons.length)}
function sendIcons(){if(icons.length===3)clue(icons.join(''));else $('phrase').textContent='Потрібно 3 емодзі'}
function sendNews(){let a=$('truth').value.trim(),b=$('lie').value.trim();if(!a||!b||a===b){$('warn').textContent='Напиши дві різні фрази';return}clue([a,b])}
function news(i){let arr=get(i,'clue').slice();return hash('news'+i)%2?arr.reverse():arr}
function box(i){return 1+(hash('box'+i)+get(i,'clue'))%3}
let strokes=[],drawing=false;
function wipe(){strokes=[];$('pad').getContext('2d').clearRect(0,0,600,420)}
function drawPad(){wipe();let c=$('pad'),ctx=c.getContext('2d');ctx.strokeStyle='#1f2855';ctx.lineWidth=9;ctx.lineCap='round';
function point(e){let b=c.getBoundingClientRect();return [Math.round((e.clientX-b.left)*600/b.width),Math.round((e.clientY-b.top)*420/b.height)]}
c.onpointerdown=e=>{drawing=true;c.setPointerCapture(e.pointerId);let a=point(e);strokes.push([a]);ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(a[0]+.5,a[1]);ctx.stroke()};
c.onpointermove=e=>{if(!drawing)return;let a=point(e),s=strokes.at(-1),b=s.at(-1);if(Math.hypot(a[0]-b[0],a[1]-b[1])<5)return;s.push(a);ctx.lineTo(...a);ctx.stroke()};c.onpointerup=c.onpointercancel=()=>drawing=false}
function sendArt(){if(!strokes.length){$('warn').textContent='Спочатку намалюй щось 🙂';return}
let step=Math.max(1,Math.ceil(strokes.flat().length/780));clue(strokes.slice(0,120).map(s=>s.filter((_,i)=>i%step===0||i===s.length-1).flat().join(',')).join(';'))}
function sketch(s){return '<svg class=sketch viewBox="0 0 600 420">'+s.split(';').map(a=>'<polyline fill="none" stroke="#1f2855" stroke-linecap="round" stroke-linejoin="round" stroke-width="9" points="'+a.replace(/[^0-9,-]/g,'')+','+a.split(',').slice(-2).join(',')+'"/>').join('')+'</svg>'}
let stamp,hot=false;
function startAction(){
ongoing=true;let t=performance.now();stamp=t;
if(kind===3){page('clock',card('Зупини на 5 секундах','Рахуй подумки','<div class=big id=clock>0,0</div>'+go('Стоп!','submit(Math.round(performance.now()-stamp))')));timer=setInterval(()=>{let s=(performance.now()-t)/1000;$('clock').textContent=s<1?s.toFixed(1):'❄'},35);return}
if(kind===10){hot=false;page('reflex',card('Тисни, коли побачиш ⛄','Увага…','<button id=target style="height:210px;font-size:64px" onpointerdown="submit(hot?Math.round(performance.now()-stamp):99999)">🌨️</button>'));timer=setTimeout(()=>{hot=true;stamp=performance.now();$('target').className='ready';$('target').textContent='⛄';sound(900)},1900+rand()*3000);return}
if(kind===7){page('cups',card('Стеж за мандаринкою','<span id=call>Дивись уважно</span>','<div style="height:150px;position:relative">'+list(3,i=>'<button class=pick id=cup'+i+' style="position:absolute;width:30%;left:'+(i*33+2)+'%;top:32px;transition:transform .55s,left .55s;pointer-events:none" onclick="submit('+i+')">'+(i===hash('cup')%3?'🍊':'🎁')+'</button>')+'</div>'));
let cups=[0,1,2].map(i=>$('cup'+i)),j=0;setTimeout(()=>{cups.forEach(x=>x.textContent='🎁');$('call').textContent='Перемішую…';timer=setInterval(()=>{if(j===5){clearInterval(timer);$('call').textContent='Де 🍊?';cups.forEach(x=>x.style.pointerEvents='auto');return}
let a=hash('s'+j)%3,b=(a+1+hash('b'+j)%2)%3;[cups[a],cups[b]]=[cups[b],cups[a]];cups.forEach((x,k)=>{x.style.left=(k*33+2)+'%';if(k===a||k===b)x.animate([{translate:'0 0'},{translate:'0 '+(k===a?'-38':'38')+'px'},{translate:'0 0'}],560)});j++},740)},1500);return}
page('sled',card('Веди Лею пальцем','<span id=hits>15 с • 0 🎁</span>','<div class=arena id=sled>'+leia+'<div class=ball>🛷</div></div>'));
let arena=$('sled'),dog=arena.querySelector('.dog'),sled=arena.querySelector('.ball'),x=.5,items=[],j=0,hits=0;
arena.onpointerdown=arena.onpointermove=e=>{let b=arena.getBoundingClientRect();x=Math.max(.1,Math.min(.9,(e.clientX-b.left)/b.width));dog.style.left=(x*100-11)+'%';sled.style.left=x*100+'%'};
timer=setInterval(()=>{let elapsed=performance.now()-t;if(elapsed>=15000)return submit(hits);
if(elapsed>j*510&&j<27){let el=document.createElement('div'),bad=hash('bomb'+j)%4===0;el.className='drop';el.textContent=bad?'💣':'🎁';arena.append(el);items.push({el,bad,start:elapsed,x:.1+(hash('drop'+j)%81)/100});j++}
items=items.filter(a=>{let progress=(elapsed-a.start)/1470;a.el.style.transform='translate('+(arena.clientWidth*a.x-16)+'px,'+(progress*arena.clientHeight-25)+'px) rotate('+progress*50+'deg)';
if(progress>=.84&&progress<=1&&Math.abs(x-a.x)<.148){a.el.remove();hits=Math.max(0,hits+(a.bad?-1:1));sound(a.bad?108:810);dog.animate([{scale:1},{scale:1.24},{scale:1}],220);return false}if(progress>1.13){a.el.remove();return false}return true});$('hits').textContent=Math.ceil((15000-elapsed)/1000)+' с • '+hits+' 🎁'},20)}
function result(){
let A=[0,1],answers=A.map(i=>get(i,'ans')),a=answers[0],b=answers[1],both=fn=>A.map(fn),check=fn=>both(i=>fn(i)?prize:0),story=fn=>[me,other].map(i=>'<div class=paper><b>'+nameOf(i)+'</b><br>'+fn(i)+'</div>').join(''),gain,detail;
switch(kind){
case 0:case 11:{let [q,...arr]=topic();gain=check(i=>answers[i]===get(1-i,'clue'));detail=para(q)+story(i=>'Моя відповідь: '+arr[get(i,'clue')]+'<br>Мій прогноз про '+nameOf(1-i)+': '+arr[answers[i]]+(gain[i]?' ✓':' ×'));break}
case 1:gain=check(i=>answers[i]>=answers[1-i]&&answers[i]>0);detail=story(i=>'Улов: '+answers[i]+' 🎁');break;
case 2:case 5:case 8:gain=check(i=>choices(1-i)[answers[i]]===task(1-i));detail=story(i=>(kind===2?sketch(get(i,'clue')):kind===8?'<h2>'+esc(get(i,'clue'))+'</h2>':'')+task(i)+'<br><small>Версія '+nameOf(1-i)+': '+choices(i)[answers[1-i]]+(gain[1-i]?' ✓':' ×')+'</small>');break;
case 3:gain=check(i=>Math.abs(answers[i]-5000)<=Math.abs(answers[1-i]-5000));detail=story(i=>(answers[i]/1000).toFixed(3)+' с • відхилення '+Math.abs(answers[i]-5000)+' мс');break;
case 4:gain=check(i=>news(1-i)[answers[i]]===get(1-i,'clue')[1]);detail=story(i=>'Правда: '+esc(get(i,'clue')[0])+'<br>Фейк: '+esc(get(i,'clue')[1])+'<br>'+nameOf(1-i)+(gain[1-i]?' вгадує!':' вірить у фейк!'));break;
case 6:{let win=1+hash('jackpot')%3;gain=answers.map(v=>v===0?1:v===win?3:0);detail=para('Три подарунки ховалися в '+['','🟥','🟦','🟩'][win])+story(i=>['Без ризику','🟥','🟦','🟩'][answers[i]]);break}
case 7:gain=check(i=>answers[i]===hash('cup')%3);detail=story(i=>gain[i]?'Мандаринка 🍊':'Порожня коробка');break;
case 9:gain=both(i=>box(a&&b?1-i:i));detail=para(a&&b?'Обмін відбувся!':'Пакунки залишилися у власників.')+story(i=>(answers[i]?'За обмін':'Проти обміну')+' • спочатку '+box(i)+' 🎁');break;
case 10:gain=check(i=>answers[i]!==99999&&answers[i]<=answers[1-i]);detail=story(i=>answers[i]===99999?'Зарано!':answers[i]+' мс');break}
return [gain,detail]}
render();if(room&&mine.name)connect();
setInterval(()=>{if(foe.name)$('notice').textContent=Date.now()-last>8500?'Відновлюємо зв’язок… Тримайте обидві вкладки відкритими.':''},2000)

function highlights(){
let entries=[];
for(let i=0;i<r;i++){
for(let j of [0,1]){
let c=players[j].a[i+':clue'];if(!c)continue;
if(Array.isArray(c))entries.push('<div class=paper><b>Фейк вечора • '+nameOf(j)+'</b><h3>«'+esc(c[1])+'»</h3></div>');
else if(typeof c==='string'&&c.includes(','))entries.push('<div class=paper><b>Виставка каракуль • '+nameOf(j)+'</b>'+sketch(c)+'</div>')
else if(typeof c==='string')entries.push('<div class=paper><b>Мем вечора • '+nameOf(j)+'</b><h2>'+esc(c)+'</h2></div>')
}}
return entries.length?'<details style="margin-top:24px"><summary>📸 Найкращі моменти вечора</summary>'+entries.join('')+'</details>':''
}
