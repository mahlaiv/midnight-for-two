
const app=$('app'),base=location.href.split('#')[0],hex=a=>Array.from(a,x=>x.toString(16).padStart(2,'0')).join(''),random=n=>hex(crypto.getRandomValues(new Uint8Array(n))),button=(t,a,c='')=>`<button class="${c}" onclick="${a}">${t}</button>`,gold=(t,a)=>button(t,a,'gold'),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let [room,secret,role]=location.hash.slice(1).split('.'),me=role==='h'?0:1,other=1-me,link=base+'#'+room+'.'+secret+'.g',players=[],clients=[],key,last=0,screen='',timer,ac;
const storage='duo-'+room+me;
let mine=players[me]=JSON.parse(localStorage.getItem(storage)||'null')||{v:0,a:{},id:random(6)},foe=players[other]={v:-1,a:{}};
function sound(freq=440){try{ac??=new AudioContext();ac.resume();let o=ac.createOscillator(),g=ac.createGain();o.frequency.value=freq;o.frequency.exponentialRampToValueAtTime(freq*.48,ac.currentTime+.28);o.connect(g);g.connect(ac.destination);g.gain.setValueAtTime(.12,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.32);o.start();o.stop(ac.currentTime+.34)}catch{}}
document.addEventListener('click',()=>sound(650))
const enc=new TextEncoder();
async function send(){
if(!key||!mine.name)return;
let iv=crypto.getRandomValues(new Uint8Array(12)),buf=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,enc.encode(JSON.stringify(mine))),msg=new Uint8Array(12+buf.byteLength);msg.set(iv);msg.set(new Uint8Array(buf),12);
for(let c of clients)if(c.connected)c.publish('leyaduo/'+room+'/'+me,msg)
}
async function connect(){
key=await crypto.subtle.importKey('raw',enc.encode(secret),'AES-GCM',false,['encrypt','decrypt']);
for(let url of ['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt']){
let c=mqtt.connect(url,{reconnectPeriod:2600,connectTimeout:8000});clients.push(c);
c.on('connect',()=>c.subscribe('leyaduo/'+room+'/'+other,()=>send()));
c.on('message',async(_,m)=>{try{let data=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:m.slice(0,12)},key,m.slice(12))));
if(!data.name||foe.id&&foe.id!==data.id)return;last=Date.now();if(data.v<=foe.v)return;players[other]=foe=data;send();render()}catch(e){console.warn(e.message)}})}
setInterval(()=>{$('statusText').textContent=Date.now()-last<6500?'● Разом':clients.some(c=>c.connected)?'Онлайн':'З’єднання…';send()},1600);
send()}
function save(){mine.v++;localStorage.setItem(storage,JSON.stringify(mine));send();render()}
function join(){let name=$('nick').value.trim()||(me?'Мандаринка':'Пряник');if(!room){location.hash=random(12)+'.'+random(16)+'.h';localStorage.setItem('duo-'+location.hash.slice(1).split('.')[0]+'0',JSON.stringify({...mine,name}));location.reload();return}mine.name=name;save();connect()}
function show(id,html){if(id===screen)return false;screen=id;clearInterval(timer);app.innerHTML=html;scrollTo(0,0);return true}
async function copy(){try{await navigator.clipboard.writeText(link);$('copy').textContent='Скопійовано ✓'}catch{prompt('Посилання',link)}}
const leia=`<svg class="dog" viewBox="0 0 180 155"><defs><radialGradient id="coat" cx=".42" cy=".35" r=".68"><stop stop-color="#ffcd89"/><stop offset="1" stop-color="#ac512a"/></radialGradient></defs><path d="M60 100Q24 155 91 151T119 99" fill="url(#coat)"/><path d="M58 102Q90 113 122 102L120 120 114 120 131 141 110 148 97 122 58 118Z" fill="#df2645"/><circle cx="89" cy="118" r="8" fill="#ffdc68"/>${[40,140].map(x=>Array.from({length:8},(_,i)=>`<circle cx="${x+11*Math.sin(i*2)}" cy="${55+i*6}" r="16" fill="#9a4624"/>`).join('')).join('')}<ellipse cx="90" cy="71" rx="47" ry="43" fill="url(#coat)"/>${Array.from({length:10},(_,i)=>`<circle cx="${51+i*8.6}" cy="${45+5*Math.cos(i*2)}" r="13" fill="#e79851"/>`).join('')}${[68,112].map(x=>`<circle cx="${x}" cy="70" r="8" fill="#23151c"/><circle cx="${x-2}" cy="67" r="3" fill="white"/>`).join('')}<ellipse cx="90" cy="94" rx="8" ry="12" fill="#ff7685"/><ellipse cx="90" cy="88" rx="24" ry="12" fill="#ffcf91"/><ellipse cx="90" cy="83" rx="10" ry="7" fill="#27151a"/><path d="M43 38Q67 -18 133 12L153 40 115 23 131 42Z" fill="#e32c44"/><path d="M46 40Q89 27 131 43" stroke="#fff8ea" stroke-linecap="round" stroke-width="16" fill="none"/><circle cx="153" cy="40" r="11" fill="white"/></svg>`

window.thump=i=>sound(240-i*32)
const goal=10,btn=button,go=gold,card=(tag,title,body)=>`<section class=ticket><span class=tag>${tag}</span><h2>${title}</h2>${body}</section>`,para=x=>'<p>'+x+'</p>',note=x=>'<p class=hint>'+x+'</p>',nameOf=i=>esc(players[i].name);
function help(){alert('Мета — зібрати 10 подарунків.\n\nКожен натискає «Кинути» на своєму телефоні. Обидва кубики стартують разом. Сума рухає фішки, дубль подвоює нагороду.\n\nГрайте на своїх екранах. Для кожного конкурсу є інструкція. У вгадуванні кожен отримує подарунок за свою правильну відповідь. У перегонах виграє швидший.\n\nЯкщо обоє набрали 10, перемагає більший рахунок. За рівності — суперфінал.')}
function lobby(){
if(!mine.name){show('start',`<div class=logo>LEYA <span>PARTY</span></div><div class=strap>Нічний випуск • 22 гри</div><div class=hero>${town()}${leia}</div>`+card(room?'Тебе кличуть у гру':'Шоу для двох','Хто першим збере 10 🎁?',para('Кидайте два кубики разом. Дубль подвоює нагороду!')+'<input id=nick placeholder="Твоє ім’я" maxlength=14 autocomplete=off>'+go(room?'Я в грі!':'Почати вечірку','join()')+note(room?'Після входу обидва побачите поле.':'Далі з’явиться QR-код для другого телефона.')));return}
if(me){show('guest',card('З’єднуємо телефони','Де мій напарник?',leia+para('Залиште сторінку з QR-кодом відкритою на першому телефоні.')));return}
let qr=qrcode(0,'M');qr.addData(link);qr.make();show('invite',card('Другий телефон','Скануй камерою',para('Або надішли посилання. Поле відкриється автоматично.')+'<div class=qr>'+qr.createSvgTag({scalable:true})+'</div><button id=copy class=gold onclick="copy()">Скопіювати запрошення</button>'+note('Не закривай цю сторінку.')))}
const titles=['Читаю думки','Лея на санях','Каракулі','Тиха північ','Фейк року','Кіно без слів','Межа 15','Де мандаринка?','Мем без слів','Таємна угода','Снігова дуель','Спільні плани'],symbols=['💞','🛷','🎨','⏰','📰','🎭','🎰','🍊','🤪','🎁','⛄','💌'];
titles.push('Колір бреше','Свідок року','Три слова','Сейф Леї','Задом наперед','Війна мандаринів','Самозванець','Дзеркальний бар','Покерфейс','Рахунок за банкет');symbols.push('🌈','🕵️','🤐','🔐','🧠','⚔️','👀','🪞','🃏','🧾')
let r,turn,pos,score,deck,kind,prize,prefix,animating=false,ongoing=false;
const get=(i,k)=>players[i].a[r+':'+k],my=k=>get(me,k),their=k=>get(other,k);
function put(k,v){if(my(k)!==undefined)return;mine.a[r+':'+k]=v;save()}
function hash(key){let z=31337;for(let c of room+'_'+r+'_'+key)z=Math.imul(z^c.charCodeAt(),16777619);z=Math.imul(z^(z>>>16),0x45d9f3b);return (z^(z>>>16))>>>0}
function pick(arr,k){return arr[hash(k)%arr.length]}
function page(k,body){return show(r+'-'+k,prefix+body)}
function bar(){return '<div class=score>'+[me,other].map(i=>`<div style="border-color:${i?'#ff839a':'#7df5da'}"><strong>${score[i]} 🎁</strong><label>${i?'🔴':'🟢'} ${i===me?'Ти':nameOf(i)}</label><div class=bar>${list(10,j=>'<i class="'+(j<score[i]?'full':'')+'"></i>')}</div></div>`).join('')+'</div>'}
function waitMsg(msg='Другий гравець завершує хід'){page('wait'+msg,card('Лея на зв’язку',msg,leia+note('Щойно ви обоє будете готові, гра продовжиться.')))}
function launch(){put('roll',1+Math.floor(rand()*6))}
function board(){return '<div class=board>'+town(true,pos,deck.map(i=>symbols[i]))+'<div class=center>'+leia+'</div></div>'}
function move(rolls){
animating=true;let current=r,path=pos[0],sum=rolls[0]+rolls[1],target=deck[(path+sum)%12];
page('roll',board()+'<div id=toss style="height:175px;margin-top:-32px;position:relative"></div><h3 id=step>Обидва кубики в грі!</h3>');window.toss($('toss'),rolls);
setTimeout(()=>{let j=0;$('step').innerHTML='<span style="color:#5affd2">'+rolls[0]+'</span> + <span style="color:#ff84a9">'+rolls[1]+'</span> = '+sum+(prize===2?' • Золотий раунд!':'');
let walk=setInterval(()=>{let a=coords[(path+j)%12],b=coords[(path+j+1)%12],st=performance.now();sound(260+j*44);
function hop(t){let p=Math.min(1,(t-st)/145);for(let i of [0,1])$('pawn'+i).setAttribute('transform','translate('+(a[0]+(b[0]-a[0])*p+(i?10:-10))+' '+(a[1]+(b[1]-a[1])*p-17-(i?16:28)*Math.sin(p*pi))+')');if(p<1)requestAnimationFrame(hop)}requestAnimationFrame(hop);
if(++j===sum){clearInterval(walk);setTimeout(()=>{if(prize===2){burst();setTimeout(()=>burst(w*.75,h*.3),280)}$('step').innerHTML='<div class="reveal">'+symbols[target]+' '+titles[target]+' • '+prize+' 🎁</div>';sound(990)},180);
setTimeout(()=>{mine.a[current+':seen']=1;localStorage.setItem(storage,JSON.stringify(mine));animating=false;render()},1000)}},155)},1750)}




function render(){
if(animating||ongoing)return;
if(!mine.name||!foe.name)return lobby();
score=[0,0];pos=[0,0];let used=[];
for(r=0;;r++){
turn=r%2;let tie=Math.min(...score)>=goal&&score[0]===score[1];
if(Math.max(...score)>=goal&&!tie){endGame();return}
if(used.length===titles.length)used=[];
let pool=titles.map((_,i)=>i).filter(i=>!used.includes(i));
let sets=[[2,5,8,14,4],[12,13,15,16,17,18,19,20,21],[0,6,9,11,17,20],[1,3,7,10,12,16,18,19]];
let curated=pool.filter(i=>sets[r%4].includes(i));if(curated.length)pool=curated;
deck=[];while(deck.length<12){let set=pool.slice();while(set.length&&deck.length<12)deck.push(set.splice(hash('tile'+deck.length)%set.length,1)[0])}
let rolls=[get(0,'roll'),get(1,'roll')],n=rolls[0]+rolls[1];prefix=bar();prize=tie?1:rolls[0]===rolls[1]?2:1;
if(!tie&&!n){page('board'+!!my('roll')+!!their('roll'),'<div class=banner>Раунд '+(r+1)+' • Дубль = 2 🎁</div>'+board()+card('Разом до наступної зупинки',my('roll')?'Кубик готовий!':their('roll')?'Тепер твій кубик!':'Кидайте разом!',my('roll')?para('Щойно '+nameOf(other)+' натисне кнопку, обидва кубики полетять.') :go('Кинути мій кубик 🎲','launch()')+note('Натисніть кожен на своєму телефоні. Сума кубиків — кількість кроків.')));return}
if(!tie&&!my('seen')){move(rolls);return}
pos[0]=pos[1]=(pos[0]+(n||0))%12;kind=tie?3:deck[pos[0]];used.push(kind);
prefix=bar()+'<div class=banner>'+symbols[kind]+' '+titles[kind]+' • '+(tie?'Суперфінал':prize===2?'Дубль ×2':'Раунд '+(r+1))+'</div>';









if(my('ans')===undefined){play();return}
if(their('ans')===undefined){waitMsg();return}
let [gain,story]=result();
for(let i=0;i<2;i++)score[i]+=gain[i];
if(!my('ok')||!their('ok')){
prefix=bar();
let label=gain[me]===gain[other]?(gain[me]?'Подарунки обом!':'Цього разу нічия'):gain[me]>gain[other]?'Ти перемагаєш!':nameOf(other)+' виграє!';
if(page('summary'+!!my('ok'),card(titles[kind],label,'<div class=pack>'+list(gain[me],j=>'<span style="animation-delay:'+j*.13+'s">🎁</span>')+'</div><h3>Ти +'+gain[me]+' &nbsp; · &nbsp; '+nameOf(other)+' +'+gain[other]+'</h3>'+story+(my('ok')?note('Ще мить, '+nameOf(other)+' дивиться результат…'):go(Math.max(...score)>=goal?'До фіналу →':'Далі →',"put('ok',1)"))))&&!my('ok')){if(gain[me]){burst();if(gain[me]>1)setTimeout(()=>burst(w*.28,h*.35),340)}sound(gain[me]?970:330)}return}
}}
function endGame(){let champ=score[0]>score[1]?0:1;if(show('end',bar()+'<div class=logo>УРА!</div><div class=hero>'+town()+leia+'</div>'+card('З Новим роком!',champ===me?'Перемога за тобою!':'Перемагає '+nameOf(champ)+'!',para('Лея присуджує переможцю право обрати перше побачення нового року.')+go('Нова вечірка','location.href=base')+highlights()))){burst();timer=setInterval(()=>burst(w*(.2+rand()*.6),h*(.15+rand()*.5)),1200)}}
const groups={
2:[
'Лея ховає кільце в олів’є|Лея дістає кільце з олів’є|Лея запікає кільце в торті|Лея міняє кільце на ковбасу',
'Санта голить бороду оленю|Олень голить бороду Санті|Санта приклеює бороду оленю|Олень краде бороду Санти',
'Сніговик продає ніс зайцю|Сніговик ловить зайця на моркву|Заєць міняє ніс сніговику|Заєць годує сніговика його носом',
'Лея ставить ялинку в унітаз|Лея дістає подарунок з унітаза|Лея змиває ялинкову кульку|Лея прикрашає унітаз гірляндою',
'Санта застряг у пральній машині|Санта пере оленя|Олень пере костюм Санти|Санта лізе в пральну машину за подарунком',
'Хтось освідчується сніговику|Сніговик освідчується людині|Сніговики розлучаються|Сніговик їсть обручку'],
5:[
'Потай розгортаю чужий подарунок|Пакую назад подарунок, який зламався|Удаю захват від жахливого подарунка|Шукаю цінник на своєму подарунку',
'На льоду рятую келих, але падаю|На льоду рятую телефон, але падаю|На льоду ловлю партнера і падаю|На льоду падаю, але вдаю, що танцюю',
'Відкриваю шампанське і влучаю в телевізор|Відкриваю шампанське і ловлю корок ротом|Відкриваю шампанське й заливаю сусіда|Намагаюся безшумно закрити шампанське',
'Тихо їм салат уночі, чую кроки|Тихо підгодовую Лею і чую кроки|Тихо ховаю порожню миску й чую кроки|Тихо шукаю виделку в салаті й чую кроки',
'Роблю селфі й випадково вмикаю відео|Роблю селфі й бачу їжу в зубах|Роблю селфі й гублю телефон у салаті|Роблю селфі й намагаюся сховати подвійне підборіддя',
'Вдаю тверезість перед батьками|Вдаю бадьорість на робочому дзвінку|Вдаю, що знаю слова гімну|Вдаю, що пам’ятаю ім’я гостя'],
8:[
'Лея краде піцу, поки я сплю|Я краду піцу, поки Лея спить|Лея засинає просто на піці|Мені сниться, що Лея пече піцу',
'Поцілунок замість подарунка|Подарунок за поцілунок|Поцілунок із чужим Сантою|Санта перериває поцілунок',
'Санта продає оленя за квиток на море|Олень летить на море без Санти|Санта забуває оленя на пляжі|Санта міняє літак на оленя',
'Лея з’їдає гроші на подарунки|Продаю подарунок за корм для Леї|Лея купує собі подарунок моєю карткою|Подарунок Леї дорожчий за мій',
'Олень засинає за кермом|Санта засинає в таксі|Олень викликає Санті таксі|Санта везе сонного оленя додому',
'Сніговик гасить ялинку собою|Сніговик тане від гірлянди|Ялинка горить, а сніговик тікає|Сніговик підпалює ялинку'],
14:[
'Подарунок, який передарували|Подарунок, який повернули в магазин|Подарунок, який купили собі|Подарунок, який забули вручити',
'Тост, який ніяк не закінчиться|Тост, під час якого всі заснули|Тост, який читають із телефона|Тост, який повторили тричі',
'Родич, що питає про весілля|Родич, що питає про дітей|Родич, що питає про зарплату|Родич, що питає про квартиру',
'Танці на столі|Танці під столом|Танці на кухні|Танці замість прибирання',
'Перший поцілунок року|Останній поцілунок року|Поцілунок з обіцянки|Поцілунок на спір']};
const emojis='🐩 🍕 💤 🫣 🧑‍🍳 💋 🎁 🎅 🎆 💕 💸 🛒 🌴 ✈️ 💼 🦌 🚗 🔥 🎄 💡 😱 😂 🤫 🍾 🫵 🏃 ⛄ 💳 🥩 🏠 🙅 🔁 ➡️ ⬅️ 🥰 😭'.split(' ');
function choices(i){let g=groups[kind];return g[(hash('scene')+i)%g.length].split('|')}
function task(i){return choices(i)[hash('secret'+i)%4]}
const topics=[
'Мене впіймали о третій ночі біля холодильника. Я скажу…|«Хотілося тільки води»|«Перевіряю, чи не зіпсувалося»|«Це остання ложка, чесно»|«А ти тут чого?»',
'Ми запізнилися на годину. Кого я звинувачу?|Лею, яка не хотіла гуляти|Таксі, яке не хотіло їхати|Годинник, який не хотів дзвонити|Тебе, бо ти все одно мене любиш',
'Який комплімент я потай вважаю образою?|«У житті ти кращий, ніж на фото»|«Тебе сьогодні не впізнати»|«Ого, ти теж так умієш?»|«Нарешті ти вгадуєш зі стилем»',
'Який мій найімовірніший злочин на вечірці?|Забрати останній шматок і вдати невинність|Забрати контейнер і не повернути|Забрати чужу куртку випадково|Забрати додому половину сирної тарілки',
'Яка роль у сімейному чаті мені найближча?|Читаю все й мовчу|Реагую сердечком замість відповіді|Пишу «ахаха» без звуку|Відповідаю подумки й забуваю',
'Про що Лея поскаржилася б психологу?|«Мене цілують без попередження»|«Мене знімають без гонорару»|«Мене будять заради обіймів»|«Мені брешуть про останній шматочок»'];
const plans=[
'Маємо один вечір у горах. Що я оберу?|Чан на вулиці під зорями|Сауну, а потім у сніг|Камін, какао і плед|Вино на балконі з видом на гори',
'Який сюрприз для мене найромантичніший?|Лист від руки про нас|Відео з наших смішних моментів|Фотоальбом із таємними підписами|Мапа наших перших побачень',
'Мені дарують цілий день без справ. Мій план?|Не вилазити з ліжка до обіду|Сніданок у ліжку й серіал|Довга ванна й вимкнений телефон|Заснути ще раз після сніданку',
'Як я хочу почути «люблю» без слів?|Несподівані обійми зі спини|Поцілунок у чоло|Долоня в долоні дорогою додому|Плед на плечі, коли я засинаю',
'Куди я витрачу спільні 5000 гривень?|Одна розкішна вечеря|П’ять нових кав’ярень|Ніч у готелі у своєму місті|Майстер-клас із вечерею на двох'];
function topic(){return pick(kind===0?topics:plans,'topic').split('|')}















function select(arr,k){return arr.map((x,i)=>btn(esc(x),"put('"+k+"',"+i+")")).join('')}
function submit(x){ongoing=false;clearInterval(timer);put('ans',x)}
function clue(x){ongoing=false;put('clue',x)}
function guessPanel(content){page('guess',card('Вгадай • '+prize+' 🎁','Що показує '+nameOf(other)+'?',content+select(choices(other),'ans')))}
function play(){
let clueMe=my('clue'),clueThem=their('clue'),tag='Нагорода • '+prize+' 🎁',intro=(title,desc,fn='startAction()')=>page('intro',card(tag,title,para(desc)+go('Почати',fn)));
if(kind>=12){if(kind===20&&clueMe!==undefined){if(clueThem===undefined)return waitMsg('Другий гравець ховає Лею…');return page('search',card('Знайди Лею','Де її сховали?',para('Обміняйтеся версіями вголос. Можна блефувати! Потім вибери справжнє місце суперника.')+select(hides,'ans')))}return extraIntro()}
switch(kind){
case 0:case 11:{
let [q,...arr]=topic();
if(clueMe===undefined)page('self',card('1 / 2 • Обери для себе',q,note('Не показуй свій вибір. Далі вгадаєш відповідь іншого.')+select(arr,'clue')));
else page('predict',card('2 / 2 • Вгадай за '+prize+' 🎁','Що обирає '+nameOf(other)+'?',para(q)+select(arr,'ans')));break}
case 1:intro('Лови подарунки!',leia+'Води Лею пальцем ліворуч і праворуч. Лови 🎁, ухиляйся від 💣. Бомба забирає один улов. За 15 секунд треба зловити більше за суперника.');break;
case 2:if(clueMe===undefined){if(page('draw',card('Намалюй пальцем • без слів',task(me),duoPrompt()+note('Без літер! Потім вгадаєш малюнок іншого за '+prize+' 🎁.')+'<canvas id=pad width=600 height=420></canvas><div class=row>'+btn('Стерти','wipe()')+go('Надіслати','sendArt()')+'</div><div id=warn></div>')))drawPad()}
else if(!clueThem)waitMsg('Ще кілька штрихів…');else guessPanel(sketch(clueThem));break;
case 3:intro('Зупини на '+(refreshTime()/1000).toFixed(1)+' с','Відрахуй подумки вказаний час. Лея відволікатиме тебе фальшивими цифрами. Натисни «Стоп» якомога ближче до цілі.');break;
case 4:if(!clueMe)page('write',card('Газета Леї','Де тут брехня?',para('Опиши той самий випадок двічі. В одному реченні підміни лише одну правдоподібну деталь. Суперник має знайти фейк.')+'<label>Правда<input maxlength=85 id=truth placeholder="Я заснув на першому ряду"></label><label>Вигадка<input maxlength=85 id=lie placeholder="Я заснув на останньому ряду"></label><div id=warn></div>'+go('Перемішати й надіслати','sendNews()')))
else if(!clueThem)waitMsg('Редакція готує новини…');else page('news',card(tag,'Що з цього вигадка?',para('Автор — '+nameOf(other))+select(news(other),'ans')));break;
case 5:{
let actor=get(turn,'performed')?1-turn:turn;
if(my('performed')&&!their('performed'))page('audience',card('Зміна ролей','Тепер дивись на '+nameOf(other),leia+para('Запам’ятай сценку. Щойно вона закінчиться, обери відповідь.')));else if(my('performed'))guessPanel('<div class=big>🎭</div>')
else if(actor===me)page('act',card('Покажи без слів',task(me),duoPrompt()+para('Відклади телефон і зіграй сцену. Коли закінчиш, натисни кнопку.')+go('Готово, показано!',"put('performed',1)")))
else if(their('performed'))guessPanel(para('Вгадай, що це було.'))
else page('watch',card('Пантоміма','Дивись на '+nameOf(other),leia+para('Зараз буде сценка без слів. Потім твоя черга показувати.')));break}
case 6:page('risk'+totalRoll(me),card('Межа — 15','Ще один кидок?',para('Набери більше за суперника, не перевищивши 15. Перебір — нуль. Кожен кидок додає від 1 до 6. Зупинись вчасно!')+'<div class=big>'+totalRoll(me)+'</div>'+note('Кидки: '+(myRolls(me).join(' + ')||'ще не було'))+go(totalRoll(me)?'Ризикнути ще раз 🎲':'Перший кидок 🎲','riskRoll()')+(totalRoll(me)?btn('Зупинитися на '+totalRoll(me),'submit(totalRoll(me))'):'')));break;
case 7:intro('Не загуби мандаринку','Запам’ятай, де лежить 🍊. Стеж за коробками, поки Лея їх міняє місцями. Вгадай потрібну коробку.');break;
case 8:if(!clueMe){if(page('emoji',card('Зашифруй трьома емодзі',task(me),duoPrompt()+'<div id=phrase class=paper>＋ ＋ ＋</div><div style="display:grid;grid-template-columns:repeat(6,1fr)">'+emojis.map((x,i)=>'<button style="padding:5px 0;font-size:22px;box-shadow:none;border:none;margin:0" onclick="addIcon('+i+')">'+x+'</button>').join('')+'</div><div class=row>'+btn('Стерти','addIcon(-1)')+go('Надіслати','sendIcons()')+'</div>')))icons=[]}
else if(!clueThem)waitMsg('Мем ще монтується…');else guessPanel('<div style="font-size:40px">'+esc(clueThem)+'</div>');break;
case 9:page('deal',card('Таємна угода','Поділити чи забрати?',para('Якщо обидва ділять, кожен отримує '+prize+' 🎁. Якщо один забирає все, йому дістається '+2*prize+' 🎁, іншому нічого. Якщо обидва жадібні — обоє з нулем.')+note('Можете домовлятися вголос. Виконувати обіцянки необов’язково.')+go('Поділити','submit(0)')+btn('Забрати все','submit(1)')));break;

case 10:intro('Стріляй тільки по ⛄','Проминуть сніжинки, сніговики в заметілі ☃️ та інші приманки. Тисни лише на ⛄ без снігу над головою. Швидший виграє, ранній дотик — промах.');break
}}
let icons=[];
function addIcon(i){if(i<0)icons.pop();else if(icons.length<3)icons.push(emojis[i]);$('phrase').textContent=icons.join(' ')+' ＋'.repeat(3-icons.length)}
function sendIcons(){if(icons.length===3)clue(icons.join(''));else $('phrase').textContent='Потрібно 3 емодзі'}
function sendNews(){let a=$('truth').value.trim(),b=$('lie').value.trim();if(!a||!b||a===b){$('warn').textContent='Напиши дві різні фрази';return}clue([a,b])}
function news(i){let arr=get(i,'clue').slice();return hash('news'+i)%2?arr.reverse():arr}
function myRolls(i){return get(i,'series')||[]}function totalRoll(i){return myRolls(i).reduce((a,b)=>a+b,0)}function riskRoll(){mine.a[r+':series']=[...myRolls(me),1+Math.floor(rand()*6)];let t=totalRoll(me);if(t>=15)submit(t===15?t:0);else save()}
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
if(kind===3){page('clock',card('Ціль • '+(refreshTime()/1000).toFixed(1)+' с','Рахуй подумки','<div class=big id=clock>0,0</div>'+go('Стоп!','submit(Math.round(performance.now()-stamp))')));timer=setInterval(()=>{let s=(performance.now()-t)/1000;$('clock').textContent=s<1?s.toFixed(1):['🫣','43','🐩','17','🙃','96'][Math.floor(s*2.7)%6]},35);return}
if(kind===10){hot=false;page('reflex',card('Лише ⛄ без снігу зверху','Не квапся…','<button id=target style="height:190px;font-size:65px" onpointerdown="submit(hot?Math.round(performance.now()-stamp):99999)">🌨️</button>'));let j=0,count=6+hash('trick')%7;timer=setInterval(()=>{let el=$('target');if(++j<count){el.textContent=pick(['☃️','❄️','🌨️','⛷️','☃️','🥶'],'lure'+j);el.animate([{scale:.8},{scale:1}],160);return}clearInterval(timer);hot=true;stamp=performance.now();el.textContent='⛄'},440);return}
if(kind===7){page('cups',card('Стеж за мандаринкою','<span id=call>Дивись уважно</span>','<div style="height:150px;position:relative">'+list(4,i=>'<button class=pick id=cup'+i+' style="position:absolute;width:23%;left:'+(i*25+1)+'%;top:32px;transition:transform .39s,left .39s;pointer-events:none" onclick="submit('+i+')">'+(i===hash('cup')%4?'🍊':'🎁')+'</button>')+'</div>'));
let cups=[0,1,2,3].map(i=>$('cup'+i)),j=0;setTimeout(()=>{cups.forEach(x=>x.textContent='🎁');$('call').textContent='Перемішую…';timer=setInterval(()=>{if(j===9){clearInterval(timer);$('call').textContent='Де 🍊?';cups.forEach(x=>x.style.pointerEvents='auto');return}
let a=hash('s'+j)%4,b=(a+1+hash('b'+j)%3)%4;[cups[a],cups[b]]=[cups[b],cups[a]];cups.forEach((x,k)=>{x.style.left=(k*25+1)+'%';if(k===a||k===b)x.animate([{translate:'0 0'},{translate:'0 '+(k===a?'-38':'38')+'px'},{translate:'0 0'}],385)});j++},487)},1500);return}
page('sled',card('Веди Лею пальцем','<span id=hits>15 с • 0 🎁</span>','<div class=arena id=sled>'+leia+'<div class=ball>🛷</div></div>'));
let arena=$('sled'),dog=arena.querySelector('.dog'),sled=arena.querySelector('.ball'),x=.5,items=[],j=0,hits=0;
arena.onpointerdown=arena.onpointermove=e=>{let b=arena.getBoundingClientRect();x=Math.max(.1,Math.min(.9,(e.clientX-b.left)/b.width));dog.style.left=(x*100-11)+'%';sled.style.left=x*100+'%'};
timer=setInterval(()=>{let elapsed=performance.now()-t;if(elapsed>=15000)return submit(hits);
if(elapsed>j*385&&j<36){let el=document.createElement('div'),bad=hash('bomb'+j)%3===0;el.className='drop';el.textContent=bad?'💣':'🎁';arena.append(el);items.push({el,bad,start:elapsed,x:.1+(hash('drop'+j)%81)/100});j++}
items=items.filter(a=>{let progress=(elapsed-a.start)/(1450-550*a.start/15000);a.el.style.transform='translate('+(arena.clientWidth*a.x-16)+'px,'+(progress*arena.clientHeight-25)+'px) rotate('+progress*50+'deg)';
if(progress>=.84&&progress<=1&&Math.abs(x-a.x)<.148){a.el.remove();hits=Math.max(0,hits+(a.bad?-1:1));sound(a.bad?108:810);dog.animate([{scale:1},{scale:1.24},{scale:1}],220);return false}if(progress>1.13){a.el.remove();return false}return true});$('hits').textContent=Math.ceil((15000-elapsed)/1000)+' с • '+hits+' 🎁'},20)}
function result(){
let A=[0,1],answers=A.map(i=>get(i,'ans')),a=answers[0],b=answers[1],both=fn=>A.map(fn),check=fn=>both(i=>fn(i)?prize:0),story=fn=>[me,other].map(i=>'<div class=paper><b>'+nameOf(i)+'</b><br>'+fn(i)+'</div>').join(''),gain,detail;
if(kind>=12&&kind!==14)return extraResult(A,answers,both,check,story);
switch(kind){
case 0:case 11:{let [q,...arr]=topic();gain=check(i=>answers[i]===get(1-i,'clue'));detail=para(q)+story(i=>'Моя відповідь: '+arr[get(i,'clue')]+'<br>Мій прогноз про '+nameOf(1-i)+': '+arr[answers[i]]+(gain[i]?' ✓':' ×'));break}
case 1:gain=check(i=>answers[i]>=answers[1-i]&&answers[i]>0);detail=story(i=>'Улов: '+answers[i]+' 🎁');break;
case 2:case 5:case 8:case 14:gain=check(i=>choices(1-i)[answers[i]]===task(1-i));detail=story(i=>(kind===2?sketch(get(i,'clue')):kind===14?'<p>«'+esc(get(i,'clue'))+'»</p>':kind===8?'<h2>'+esc(get(i,'clue'))+'</h2>':'')+task(i)+'<br><small>Версія '+nameOf(1-i)+': '+choices(i)[answers[1-i]]+(gain[1-i]?' ✓':' ×')+'</small>');break;
case 3:gain=check(i=>Math.abs(answers[i]-refreshTime())<=Math.abs(answers[1-i]-refreshTime()));detail=para('Ціль '+(refreshTime()/1000).toFixed(1)+' с')+story(i=>(answers[i]/1000).toFixed(3)+' с • відхилення '+Math.abs(answers[i]-refreshTime())+' мс');break;
case 4:gain=check(i=>news(1-i)[answers[i]]===get(1-i,'clue')[1]);detail=story(i=>'Правда: '+esc(get(i,'clue')[0])+'<br>Фейк: '+esc(get(i,'clue')[1])+'<br>'+nameOf(1-i)+(gain[1-i]?' вгадує!':' вірить у фейк!'));break;
case 6:gain=check(i=>answers[i]>0&&answers[i]>=answers[1-i]);detail=story(i=>myRolls(i).join(' + ')+' = '+totalRoll(i)+(totalRoll(i)>15?' • перебір!':''));break;
case 7:gain=check(i=>answers[i]===hash('cup')%4);detail=story(i=>gain[i]?'Мандаринка 🍊':'Порожня коробка');break;
case 9:gain=both(i=>answers[1-i]?0:answers[i]?2*prize:prize);detail=story(i=>answers[i]?'Забрати все':'Поділити');break;
case 10:gain=check(i=>answers[i]!==99999&&answers[i]<=answers[1-i]);detail=story(i=>answers[i]===99999?'Зарано!':answers[i]+' мс');break}
return [gain,detail]}
function duoPrompt(){return '<details class=paper><summary>Які деталі важливі?</summary>'+choices(me).filter(x=>x!==task(me)).map(x=>'<p class=hint>Не переплутай з варіантом «'+x+'»</p>').join('')+'</details>'}
function refreshTime(){return 6100+hash('time')%37*100}
function prizeText(){return prize+' 🎁'}
const pigments=['#b51746','#1754bf','#00743c','#8533ba'],inks=['Червоний','Синій','Зелений','Фіолетовий'],tracks=['🐩','🦌','🐾','🎁','🎄','☃️'];
const archives=[
['О 23:41 Лея втекла з кухні з чотирма тарталетками. О 23:47 дві знайшли під синім пледом. О 23:54 тато мовчки з’їв третю. Четверту ніхто не бачив.','Коли знайшли перші дві?','23:47','23:41','23:44','23:54'],
['У сусідів з квартири 37 зникла шуба. У квартирі 73 знайшли буряк. Лея з квартири 39 відмовилась говорити без адвоката з квартири 79.','З якої квартири адвокат?','79','73','39','37'],
['За вечір дід виголосив сім тостів. За здоров’я — три, за любов — один. Ще два за здоров’я він забув договорити. Останній був за таксі.','Скільки повних тостів за здоров’я?','3','2','5','4'],
['Оля ховала ключі від караоке у вазі. Вася переклав їх у салатник. Лея перенесла салатник на диван, а ключі опинились у капці Олі.','Куди ключі поклав Вася?','У салатник','У капець','На диван','У вазу'],
['Зі столу зникли 12 бутербродів. Два вкрав тато, чотири забрала тітка. Лея сховала три, один повернула. За решту відповідає кіт.','Скільки залишилося на совісті кота?','4','3','5','6']];
function archive(){return pick(archives,'case')}
function puzzle(){
let a=2+hash('a')%4,b=1+hash('b')%3,c=1+hash('c')%3;
if(kind===15)return ['Три цифри. Перша — '+a+'. Друга на '+b+' більша за першу. Третя на '+c+' менша за другу. Зламай сейф Леї.',String(111*a+11*b-c),[1,-10,9]];
let x=12+hash('x')%12,y=6+hash('y')%5;
return ['Один мандарин коштує '+x+' грн, пряник — '+y+' грн. Лея бере 4 мандарини й 3 пряники. Кожен другий мандарин безкоштовний. Скільки платити?',String(2*x+3*y),[y,-y,x]]}
function testPack(){
let [desc,ask,right,opts]=kind===13?[archive()[0],archive()[1],archive()[2],archive().slice(3)]:[puzzle()[0],'Обери відповідь',puzzle()[1],puzzle()[2].map(d=>String(+puzzle()[1]+d))];
let list=opts.slice();list.splice(hash('pos')%4,0,right);return {desc,ask,right,list}}
let challenge;
function extraIntro(){
let title=titles[kind],start=(msg)=>page('extra',card('На кону '+prizeText(),title,para(msg)+go('Поїхали!','extraStart()')));
switch(kind){
case 12:return start('Обери колір, яким написане слово. Наприклад, якщо «Синій» написано червоним, тисни «Червоний». Хто швидше пройде 10 слів, той виграє. Помилка додає 2 секунди.');
case 13:return start('Є 9 секунд, щоб прочитати новину про нічний скандал. Потім текст зникне. Запам’ятай деталі й дай одну точну відповідь.');
case 14:if(!my('clue'))return page('forbid',card('Підказка з трьох слів',task(me),para('Опиши цю фразу рівно трьома іншими словами. Без цифр. Не повторюй слова з назви й не бери спільнокореневі. Інший гравець має впізнати сцену.')+duoPrompt()+'<input id=hint maxlength=52 placeholder="Наприклад, «салат у кишені»"><div id=warn class=hot></div>'+go('Надіслати','taboo()')));
if(!their('clue'))return waitMsg('Народжується шедевр…');return guessPanel('<div class=paper>«'+esc(their('clue'))+'»</div>');
case 15:case 21:return start('В обох одне завдання. Виграє найшвидша правильна відповідь. Час іде від натискання «Поїхали».');
case 16:return start('Лея покаже сім символів по одному. Повтори їх у зворотному порядку. Переможе той, хто поставить більше символів на свої місця.');
case 17:return page('auction',card('Битва за 3 столи','Поділи 9 мандаринів',para('На кожному столі виграє більша ставка. Забери більше столів, ніж суперник. Розподіли всі 9, суперник побачить ставки лише у фіналі.')+'<div id=bids></div>'+go('Підтвердити ставки','bidDone()')+'<div class=hot id=warn></div>'))&&bidShow([0,0,0]);
case 18:return start('Знайди єдину відмінну пару емодзі в кожній із п’яти сіток. Хто швидше, той виграє. Кожна хибна спроба додає 2 секунди.');
case 19:return start('Лея показує стрілки. На зеленому фоні обирай той самий напрямок, на рожевому — протилежний. 10 кроків на швидкість, за помилку +2 секунди.');
case 20:return page('trap',card('Психологічна дуель','Де заховаєш Лею?',para('Сховай її, а потім уголос назви будь-яке місце. Можна блефувати. Після цього вгадай схованку іншого гравця.')+select(hides,'clue')))
}}
const hides=['Під пледом на дивані','За диваном під ялинкою','За шторами біля ялинки','У коробці за шторами'];
function taboo(){let s=$('hint').value.trim(),words=s.toLowerCase().match(/[а-яіїєґ’ʼ']+/gu)||[];if(words.length!==3||/[^а-яіїєґ’ʼ' -]/iu.test(s)||words.some(w=>w.length>2&&task(me).toLowerCase().includes(w.slice(0,Math.min(4,w.length)))))return $('warn').textContent='Потрібні три інші слова українською.';clue(s)}
let bids;
function bidShow(arr){bids=arr;$('bids').innerHTML='<h3>Залишилось '+(9-arr.reduce((a,b)=>a+b))+' 🍊</h3>'+arr.map((v,j)=>'<div class=row style="margin:6px auto"><span style="flex:1;white-space:nowrap">'+['🍰 Десерти','🍾 Бар','🎤 Караоке'][j]+'</span><button style="width:45px;padding:8px" onclick="changeBid('+j+',-1)">−</button><b>'+v+'</b><button style="width:45px;padding:8px" onclick="changeBid('+j+',1)">+</button></div>').join('')}
function changeBid(j,d){if(bids[j]+d<0||bids.reduce((a,b)=>a+b)+d>9)return;bids[j]+=d;bidShow(bids)}
function bidDone(){if(bids.reduce((a,b)=>a+b)===9)submit(bids);else $('warn').textContent='Ще є мандарини!'}
function seq(j){return hash('back'+j)%6}
function extraStart(){
ongoing=true;challenge={t:performance.now(),step:0,errors:0,arr:[]};page('challenge',card(titles[kind],'<span id=progress></span>','<div id=playarea></div>'));
let box=$('playarea'),heading=$('progress');
if([13,15,21].includes(kind)){
let p=testPack(),ask=()=>{clearInterval(timer);heading.textContent=p.ask;box.innerHTML=(kind===13?'':para(p.desc))+'<div class=grid>'+p.list.map((x,i)=>btn(x,'answerTest('+i+')')).join('')+'</div>';challenge.t=performance.now()};
if(kind!==13)return ask();heading.textContent='9 с';box.innerHTML='<div class=paper>'+p.desc+'</div><div class=drain></div>';timer=setInterval(()=>{let n=9-Math.floor((performance.now()-challenge.t)/1000);heading.textContent=n+' с';if(n<=0)ask()},100);return}
if(kind===16){let k=0;function showOne(){if(k===7){clearInterval(timer);heading.textContent='Від кінця до початку';box.innerHTML='<div class=paper id=chain>Останній символ?</div><div class=tiles>'+tracks.map((x,i)=>btn(x,'reverseTap('+i+')')).join('')+'</div>';return}heading.textContent=(k+1)+' із 7';box.innerHTML='<div class="flash big">'+tracks[seq(k++)]+'</div>';sound(380+k*47)}showOne();timer=setInterval(showOne,710);return}
quick()}
function reverseTap(i){let a=challenge.arr;a.push(i);$('chain').textContent=a.map(j=>tracks[j]).join(' ');if(a.length===7)submit(a)}
function answerTest(i){submit({i,ms:Math.round(performance.now()-challenge.t)})}
const differences=[['🎅🤶','🤶🎅'],['🌲🎄','🎄🌲'],['🤨😏','🤨😒'],['❄️☃️','❄️⛄'],['🎁🎀','🎀🎁'],['🙃🙂','🙂🙃'],['😵‍💫😵','😵😵‍💫'],['🕚🕛','🕛🕛']];
function quick(){
let j=challenge.step,n=kind===18?5:10;
if(j===n)return submit({ms:Math.round(performance.now()-challenge.t),err:challenge.errors});
$('progress').textContent=(j+1)+' / '+n+' • штраф '+challenge.errors*2+' с';
let target=hash('target'+j),e=$('playarea'),make=(x,i)=>btn(x,'quickTap('+i+')');
if(kind===18){let pair=differences[(hash('diff')+j)%differences.length];challenge.want=target%16;e.innerHTML='<div class=odd>'+list(16,i=>make(pair[+(i===challenge.want)],i))+'</div>';return}
if(kind===12){challenge.want=target%4;e.innerHTML='<div class="ink reveal" style="color:'+pigments[challenge.want]+'">'+inks[(challenge.want+1+hash('word'+j)%3)%4]+'</div><div class=grid>'+inks.map(make).join('')+'</div>';return}
let arrows=['↑','→','↓','←'],rev=hash('rev'+j)%3!==0;challenge.want=(target+(rev?2:0))%4;e.innerHTML='<div class="ink reveal" style="background:'+(rev?'#ff95a9':'#87eac1')+'">'+arrows[target%4]+'<div class=hint>'+(rev?'Навпаки':'Як на стрілці')+'</div></div><div class="grid arrows">'+arrows.map(make).join('')+'</div>'}
function quickTap(i){if(i!==challenge.want){challenge.errors++;sound(110);$('playarea').animate([{transform:'translateX(-8px)'},{transform:'translateX(8px)'},{transform:'none'}],170);$('progress').textContent='Ой! Штраф '+challenge.errors*2+' с';return}challenge.step++;quick()}
function extraResult(A,answers,both,check,story){
let v=answers,detail='',gain,larger=arr=>check(i=>arr[i]>0&&arr[i]>=arr[1-i]);
if(kind===20){gain=check(i=>v[i]===get(1-i,'clue'));detail=story(i=>'Лея: '+hides[get(i,'clue')]+'<br>Пошук: '+hides[v[i]]+(gain[i]?' ✓':' ×'))}
if(kind===17){let won=both(i=>v[i].filter((x,j)=>x>v[1-i][j]).length);gain=check(i=>won[i]>won[1-i]);detail=story(i=>'🍰 '+v[i][0]+' · 🍾 '+v[i][1]+' · 🎤 '+v[i][2]+'<br>Виграно столів: '+won[i])}
if(kind===16){let hits=both(i=>v[i].filter((x,j)=>x===seq(6-j)).length);gain=larger(hits);detail=para('Правильно: '+list(7,j=>tracks[seq(6-j)]))+story(i=>v[i].map(j=>tracks[j]).join('')+' • '+hits[i]+'/7')}
if([13,15,21].includes(kind)){let p=testPack(),ok=both(i=>p.list[v[i].i]===p.right);gain=check(i=>ok[i]&&(kind===13||!ok[1-i]||v[i].ms<=v[1-i].ms));detail=para(p.desc)+para('Відповідь: '+p.right)+story(i=>p.list[v[i].i]+(ok[i]?' ✓':' ×')+(kind===13?'':' · '+(v[i].ms/1000).toFixed(2)+' с'))}
if([12,18,19].includes(kind)){let total=both(i=>v[i].ms+2000*v[i].err);gain=check(i=>total[i]<=total[1-i]);detail=story(i=>(v[i].ms/1000).toFixed(2)+' с + '+v[i].err*2+' с штрафу = '+(total[i]/1000).toFixed(2)+' с')}
return [gain,detail]}

render();if(room&&mine.name)connect();
setInterval(()=>{if(foe.name)$('notice').textContent=Date.now()-last>8500?'Відновлюємо зв’язок… Тримайте обидві вкладки відкритими.':''},2000)

function highlights(){
let entries=[];
for(let i=0;i<r;i++){
for(let j of [0,1]){
let c=players[j].a[i+':clue'];if(!c)continue;
if(Array.isArray(c))entries.push('<div class=paper><b>Фейк вечора • '+nameOf(j)+'</b><h3>«'+esc(c[1])+'»</h3></div>');
else if(typeof c==='string'&&/^[0-9,;-]+$/.test(c))entries.push('<div class=paper><b>Виставка каракуль • '+nameOf(j)+'</b>'+sketch(c)+'</div>')
else if(typeof c==='string')entries.push('<div class=paper><b>Мем вечора • '+nameOf(j)+'</b><h2>'+esc(c)+'</h2></div>')
}}
return entries.length?'<details style="margin-top:24px"><summary>📸 Найкращі моменти вечора</summary>'+entries.join('')+'</details>':''
}
