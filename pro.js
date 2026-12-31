
const app=$('app'),base=location.href.split('#')[0],hex=a=>Array.from(a,x=>x.toString(16).padStart(2,'0')).join(''),random=n=>hex(crypto.getRandomValues(new Uint8Array(n))),button=(t,a,c='')=>`<button class="${c}" onclick="${a}">${t}</button>`,gold=(t,a)=>button(t,a,'gold'),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let [room,secret,role]=location.hash.slice(1).split('.'),me=role==='h'?0:1,other=1-me,link=base+'#'+room+'.'+secret+'.g',players=[],clients=[],key,last=0,screen='',timer,ac;
const storage='pro-'+room+me;
let mine=players[me]=JSON.parse(localStorage.getItem(storage)||'null')||{v:0,a:{},id:random(6)},foe=players[other]={v:-1,a:{}};
function sound(freq=440){try{ac??=new AudioContext();ac.resume();let o=ac.createOscillator(),g=ac.createGain();o.frequency.value=freq;o.frequency.exponentialRampToValueAtTime(freq*.48,ac.currentTime+.28);o.connect(g);g.connect(ac.destination);g.gain.setValueAtTime(.12,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.32);o.start();o.stop(ac.currentTime+.34)}catch{}}
document.addEventListener('click',()=>sound(650))
const enc=new TextEncoder();
async function send(){
if(!key||!mine.name)return;
let iv=crypto.getRandomValues(new Uint8Array(12)),buf=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,enc.encode(JSON.stringify(mine))),msg=new Uint8Array(12+buf.byteLength);msg.set(iv);msg.set(new Uint8Array(buf),12);
for(let c of clients)if(c.connected)c.publish('leyapro/'+room+'/'+me,msg)
}
async function connect(){
key=await crypto.subtle.importKey('raw',enc.encode(secret),'AES-GCM',false,['encrypt','decrypt']);
for(let url of ['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt']){
let c=mqtt.connect(url,{reconnectPeriod:2600,connectTimeout:8000});clients.push(c);
c.on('connect',()=>c.subscribe('leyapro/'+room+'/'+other,()=>send()));
c.on('message',async(_,m)=>{try{let data=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:m.slice(0,12)},key,m.slice(12))));
if(!data.name||foe.id&&foe.id!==data.id)return;last=Date.now();if(data.v<=foe.v)return;players[other]=foe=data;send();render()}catch(e){console.warn(e.message)}})}
setInterval(()=>{$('statusText').textContent=Date.now()-last<6500?'● Разом':clients.some(c=>c.connected)?'Онлайн':'З’єднання…';send()},1600);
send()}
function save(){mine.v++;localStorage.setItem(storage,JSON.stringify(mine));send();render()}
function join(){let name=$('nick').value.trim()||(me?'Мандаринка':'Пряник');if(!room){location.hash=random(12)+'.'+random(16)+'.h';localStorage.setItem('pro-'+location.hash.slice(1).split('.')[0]+'0',JSON.stringify({...mine,name}));location.reload();return}mine.name=name;save();connect()}
function show(id,html){if(id===screen)return false;screen=id;clearInterval(timer);app.innerHTML=html;scrollTo(0,0);return true}
async function copy(){try{await navigator.clipboard.writeText(link);$('copy').textContent='Скопійовано ✓'}catch{prompt('Посилання',link)}}
const leia=`<svg class="dog" viewBox="0 0 180 155"><defs><radialGradient id="coat" cx=".42" cy=".35" r=".68"><stop stop-color="#ffcd89"/><stop offset="1" stop-color="#ac512a"/></radialGradient></defs><path d="M60 100Q24 155 91 151T119 99" fill="url(#coat)"/><path d="M58 102Q90 113 122 102L120 120 114 120 131 141 110 148 97 122 58 118Z" fill="#df2645"/><circle cx="89" cy="118" r="8" fill="#ffdc68"/>${[40,140].map(x=>Array.from({length:8},(_,i)=>`<circle cx="${x+11*Math.sin(i*2)}" cy="${55+i*6}" r="16" fill="#9a4624"/>`).join('')).join('')}<ellipse cx="90" cy="71" rx="47" ry="43" fill="url(#coat)"/>${Array.from({length:10},(_,i)=>`<circle cx="${51+i*8.6}" cy="${45+5*Math.cos(i*2)}" r="13" fill="#e79851"/>`).join('')}${[68,112].map(x=>`<circle cx="${x}" cy="70" r="8" fill="#23151c"/><circle cx="${x-2}" cy="67" r="3" fill="white"/>`).join('')}<ellipse cx="90" cy="94" rx="8" ry="12" fill="#ff7685"/><ellipse cx="90" cy="88" rx="24" ry="12" fill="#ffcf91"/><ellipse cx="90" cy="83" rx="10" ry="7" fill="#27151a"/><path d="M43 38Q67 -18 133 12L153 40 115 23 131 42Z" fill="#e32c44"/><path d="M46 40Q89 27 131 43" stroke="#fff8ea" stroke-linecap="round" stroke-width="16" fill="none"/><circle cx="153" cy="40" r="11" fill="white"/></svg>`

window.thump=i=>sound(240-i*32)
const goal=10,btn=button,go=gold,card=(tag,title,body)=>`<section class=ticket><span class=tag>${tag}</span><h2>${title}</h2>${body}</section>`,para=x=>'<p>'+x+'</p>',note=x=>'<p class=hint>'+x+'</p>',nameOf=i=>esc(players[i].name);
function help(){alert('Збери 10 подарунків. Кидайте кубики разом. Сума рухає фішки, дубль подвоює нагороду.\n\nКожен конкурс — серія завдань. Більше правильних відповідей дає перемогу. За однакової точності виграє швидший. У творчих конкурсах за однаковий ненульовий результат подарунок отримують обоє.\n\nНа початку кожної серії є короткі правила. Поки граєте, залишайте свої вкладки відкритими.')}
function lobby(){
if(!mine.name){show('start',`<div class=logo>LEYA <span>PARTY</span></div><div class=strap>Вища ліга • 28 конкурсів</div><div class=hero>${town()}${leia}</div>`+card(room?'Тебе кличуть у гру':'Шоу для двох','Хто першим збере 10 🎁?',para('Змагайтеся в пам’яті, логіці та кмітливості. Дубль подвоює нагороду!')+'<input id=nick placeholder="Твоє ім’я" maxlength=14 autocomplete=off>'+go(room?'Я в грі!':'Почати вечірку','join()')+note(room?'Після входу обидва побачите поле.':'Далі з’явиться QR-код для другого телефона.')));return}
if(me){show('guest',card('З’єднуємо телефони','Де мій напарник?',leia+para('Залиште сторінку з QR-кодом відкритою на першому телефоні.')));return}
let qr=qrcode(0,'M');qr.addData(link);qr.make();show('invite',card('Другий телефон','Скануй камерою',para('Або надішли посилання. Поле відкриється автоматично.')+'<div class=qr>'+qr.createSvgTag({scalable:true})+'</div><button id=copy class=gold onclick="copy()">Скопіювати запрошення</button>'+note('Не закривай цю сторінку.')))}
let r,turn,pos,score,deck,kind,prize,prefix,animating=false,ongoing=false;
const get=(i,k)=>players[i].a[r+':'+k],my=k=>get(me,k),their=k=>get(other,k);
function put(k,v){if(my(k)!==undefined)return;mine.a[r+':'+k]=v;save()}
function hash(key){let z=31337;for(let c of room+'_'+r+'_'+key)z=Math.imul(z^c.charCodeAt(),16777619);z=Math.imul(z^(z>>>16),0x45d9f3b);return (z^(z>>>16))>>>0}
function pick(arr,k){return arr[hash(k)%arr.length]}
function page(k,body){return show(r+'-'+k,prefix+body)}
function bar(){return '<div class=score>'+[me,other].map(i=>`<div style="border-color:${i?'#ff839a':'#7df5da'}"><strong>${score[i]} 🎁</strong><label>${i?'🔴':'🟢'} ${i===me?'Ти':nameOf(i)}</label><div class=bar>${list(10,j=>'<i class="'+(j<score[i]?'full':'')+'"></i>')}</div></div>`).join('')+'</div>'}
function pace(){let n=their('progress')||0;return nameOf(other)+' • '+n+' / '+total()}function waitMsg(){let n=their('progress')||0;page('wait'+n,card('Серію пройдено','Твій результат '+my('ans').wins+' / '+total(),leia+(creative()?'':wrap(pace(),'explain'))+note('Чекаємо на другого гравця. Результат з’явиться автоматично.')))}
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
if(animating||ongoing){if(ongoing&&$('pace'))$('pace').textContent=pace();return}
if(!mine.name||!foe.name)return lobby();
score=[0,0];pos=[0,0];let used=[];
for(r=0;;r++){
turn=r%2;let tie=Math.min(...score)>=goal&&score[0]===score[1];
if(Math.max(...score)>=goal&&!tie){endGame();return}
if(used.length===titles.length)used=[];
let pool=titles.map((_,i)=>i).filter(i=>!used.includes(i));
let sets=[banks[0],banks[1],banks[2],banks[3]];
let curated=pool.filter(i=>sets[r%4].includes(i));if(curated.length)pool=curated;
deck=[];while(deck.length<12){let set=pool.slice();while(set.length&&deck.length<12)deck.push(set.splice(hash('tile'+deck.length)%set.length,1)[0])}
let rolls=[get(0,'roll'),get(1,'roll')],n=rolls[0]+rolls[1];prefix=bar();prize=tie?1:rolls[0]===rolls[1]?2:1;
if(!tie&&!n){page('board'+!!my('roll')+!!their('roll'),'<div class=banner>Раунд '+(r+1)+' • Дубль = 2 🎁</div>'+board()+card('Разом до наступної зупинки',my('roll')?'Кубик готовий!':their('roll')?'Тепер твій кубик!':'Кидайте разом!',my('roll')?para('Щойно '+nameOf(other)+' натисне кнопку, обидва кубики полетять.') :go('Кинути мій кубик 🎲','launch()')+note('Натисніть кожен на своєму телефоні. Сума кубиків — кількість кроків.')));return}
if(!tie&&!my('seen')){move(rolls);return}
pos[0]=pos[1]=(pos[0]+(n||0))%12;kind=tie?10:deck[pos[0]];used.push(kind);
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
let strokes=[],drawing=false;
function wipe(){strokes=[];$('pad').getContext('2d').clearRect(0,0,600,420)}
function drawPad(){wipe();let c=$('pad'),ctx=c.getContext('2d');ctx.strokeStyle='#1f2855';ctx.lineWidth=9;ctx.lineCap='round';
function point(e){let b=c.getBoundingClientRect();return [Math.round((e.clientX-b.left)*600/b.width),Math.round((e.clientY-b.top)*420/b.height)]}
c.onpointerdown=e=>{drawing=true;c.setPointerCapture(e.pointerId);let a=point(e);strokes.push([a]);ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(a[0]+.5,a[1]);ctx.stroke()};
c.onpointermove=e=>{if(!drawing)return;let a=point(e),s=strokes.at(-1),b=s.at(-1);if(Math.hypot(a[0]-b[0],a[1]-b[1])<5)return;s.push(a);ctx.lineTo(...a);ctx.stroke()};c.onpointerup=c.onpointercancel=()=>drawing=false}
function sendArt(){if(!strokes.length){$('warn').textContent='Спочатку намалюй щось 🙂';return}
let step=Math.max(1,Math.ceil(strokes.flat().length/780));clue(strokes.slice(0,120).map(s=>s.filter((_,i)=>i%step===0||i===s.length-1).flat().join(',')).join(';'))}
function sketch(s){return '<svg class=sketch viewBox="0 0 600 420">'+s.split(';').map(a=>'<polyline fill="none" stroke="#1f2855" stroke-linecap="round" stroke-linejoin="round" stroke-width="9" points="'+a.replace(/[^0-9,-]/g,'')+','+a.split(',').slice(-2).join(',')+'"/>').join('')+'</svg>'}
const pigments=['#b51746','#1754bf','#00743c','#8533ba'],inks=['Червоний','Синій','Зелений','Фіолетовий'],tracks=['🐩','🦌','🐾','🎁','🎄','☃️'];
function taboo(){let s=$('hint').value.trim(),words=s.toLowerCase().match(/[а-яіїєґ’ʼ']+/gu)||[];if(words.length!==3||/[^а-яіїєґ’ʼ' -]/iu.test(s)||words.some(w=>w.length>2&&task(me).toLowerCase().includes(w.slice(0,Math.min(4,w.length)))))return $('warn').textContent='Потрібні три інші слова українською.';clue(s)}
const modes=[
['🗺️','Слідами Леї',5,'Запам’ятай маршрут. Торкайся клітин у тому самому порядку. Після першого показу сліди зникнуть.'],
['🕵️','Після вечірки',6,'Запам’ятай стіл. Після спалаху кілька речей зміняться. Торкнися всіх змінених місць.'],
['🎨','Каракулі',4,'Намалюй сцену без літер. Потім вгадай малюнок іншого. Варіанти дуже схожі, тож малюй деталі.'],
['🌈','Колір бреше',14,'Обери колір чорнила. Якщо «Синій» написано червоним, тисни «Червоний». Уважно: кнопки мінятимуться місцями.'],
['📸','Свідки корпоративу',5,'Прочитай історію до спалаху. Потім згадай деталь, про яку спитає Лея. Час читання скорочується.'],
['🎭','Без звуку',4,'По черзі показуйте свої сцени без слів. Після обох виступів вгадайте, що саме показував інший.'],
['🧮','Чек за банкет',6,'Знайди рівно три ціни, що разом дають потрібну суму. Підходить будь-яка правильна трійка.'],
['🍊','Подвійне дно',5,'Стеж за пакунками, поки вони міняються місцями. Після перемішування знайди всі мандаринки.'],
['🎬','Кіно в емодзі',4,'Зашифруй сюжет чотирма емодзі. Порядок важливий. Потім розшифруй сюжет партнера.'],
['🪑','Хто біля кого?',6,'Лея розсадила гостей в один ряд. Віднови порядок за підказками. Обирай гостей зліва направо.'],
['🪞','Льодове дзеркало',14,'Виконай команду над стрілкою. «Навпаки» означає протилежний напрямок, «Праворуч» — поворот стрілки на чверть оберту вправо.'],
['🧾','Бар без калькулятора',6,'Запам’ятай початкову кількість келихів. Стеж за тим, скільки додали й забрали. Назви залишок.'],
['🧠','Дежавю',16,'Порівнюй кожну картку з тією, що була два ходи тому. Для ряду Лея, торт, Лея відповідь «Так».'],
['🎞️','Перемотка',5,'Події промайнуть по одній. Віднови їхній точний порядок, торкаючись карток.'],
['🤐','Три слова',4,'Дай підказку рівно з трьох слів. Без слів із назви та їхніх спільнокореневих форм. Потім розгадай чужу підказку.'],
['⚖️','Мандаринова алгебра',6,'За рівностями знайди ціну кожного символу. Обчисли останній рядок. Спочатку множення.'],
['⏪','Зворотний порядок',5,'Запам’ятай символи. Введи їх від останнього до першого. Символи можуть повторюватися.'],
['🧊','Крижаний куб',6,'Запам’ятай підсвічені клітини. Уяви поворот усього поля за підказкою й відміть їхні нові місця.'],
['👀','Самозванець',9,'Знайди єдину пару, що відрізняється. Перший дотик зараховується.'],
['🧭','Занесло в замет',7,'Лея стоїть біля прапорця обличчям угору. Кожна команда повертає її, а потім вона йде на одну клітину. Познач фініш.'],
['🃏','Зниклі пари',6,'Поглянь на відкриті картки. Після перевороту знайди обидві копії символу, про який запитає Лея.'],
['⚡','Подвійна увага',14,'Порівнюй дві картки за вказаною ознакою. Інші відмінності ігноруй. Ознака змінюється кожного разу.'],
['⏱️','Сліпий метроном',5,'Дочекайся старту. Натисни «Стоп» точно в заданий час. Допуск показано в кожній спробі.'],
['💡','Коротке замикання',5,'Вимкни всі лампочки. Натискання перемикає лампу та її сусідів згори, знизу й з боків. Кількість ходів обмежена.'],
['🛷','Сніговий лабіринт',5,'Проведи Лею до санчат найкоротшим шляхом. Торкайся сусідніх клітин без ялинок. Діагоналі заборонені.'],
['🧳','Багаж Санти',5,'Розподіли валізи порівну за вагою. Торкайся валіз, щоб перенести їх на інший бік.'],
['🕯️','Алібі за хвилину',6,'Прочитай, коли гості прийшли й пішли. Після спалаху вибери всіх, хто був у кімнаті в зазначену хвилину.'],
['🎹','Гірлянда',5,'Запам’ятай послідовність спалахів і повтори її. Одна лампа може блимнути двічі.']];
const titles=modes.map(m=>m[1]),symbols=modes.map(m=>m[0]);
const banks=[[0,1,4,7,11,12,13,16,20,26,27],[6,9,15,17,19,23,24,25],[2,5,8,14],[3,10,18,21,22]];
const progressKey=()=>storage+'-step-'+r;
let stage=0,run,question,version=0,lock=false,started=0,chosen=[],cells=[],log=[],seqNo=0;
const total=()=>modes[kind][2],creative=()=>banks[2].includes(kind);
const range=n=>Array.from({length:n},(_,i)=>i),sum=a=>a.reduce((x,y)=>x+y,0),wrap=(s,cls='paper')=>'<div class="'+cls+'">'+s+'</div>';
const randomAt=(n,key='')=>hash(kind+'/'+stage+'/'+key)%n;
function mix(values,key='mix'){let a=values.slice();for(let j=a.length-1;j>0;j--){let i=randomAt(j+1,key+j);[a[i],a[j]]=[a[j],a[i]]}return a}
const some=(a,n,key)=>mix(a,key).slice(0,n);
const faces=['🐩','🍊','🍾','🎄','🎷','🥂','🛷','🥐','🧣','🧸','🎁','🧤','🔔','🎩','🪩','⛄','🍒','🍕','🥑','🎤','🎺','🫧','🐈','🦊','🎀','🎯','🎮','🪁','🕶️','🥇'];
const names=['Оля','Лев','Тім','Яна','Макс','Іра','Дан','Інна','Віра','Женя','Жора','Анна'];
function play(){
let m=modes[kind];
if(!my('begin')){page('brief',card((creative()?'Шоу для двох':banks[0].includes(kind)?'Пам’ять':banks[1].includes(kind)?'Логіка':'Точність')+' • '+prize+' 🎁',m[1],'<div class=big>'+m[0]+'</div>'+para(m[3])+wrap('<b>'+total()+(creative()?' сцени':' завдань')+'</b><br>'+(creative()?'Кожне вгадування дає один бал. За рівності з ненульовим результатом нагорода обом.':'Перемагає точність. За однакової кількості правильних відповідей вирішує час.') ,'explain')+go('Почати серію','put(\'begin\',1)')));return}
if(creative()){showParty();return}
if(ongoing)return;
ongoing=true;run=JSON.parse(localStorage.getItem(progressKey())||'null')||{wins:0,ms:0,log:[]};stage=run.log.length;nextTrial()}
function result(){
let a=get(0,'ans'),b=get(1,'ans'),values=[a,b],gain=values.map((v,i)=>{let o=values[1-i];return v.wins>o.wins||v.wins===o.wins&&v.wins>0&&(creative()||v.ms<=o.ms)?prize:0});
let story=[me,other].map(i=>{let v=values[i];return wrap('<b>'+nameOf(i)+'</b> • '+v.wins+' / '+total()+(creative()?'':' • '+(v.ms/1000).toFixed(2)+' с')+'<div class=trackline>'+v.log.map(x=>'<i class="'+(x?'yes':'no')+'">'+(x?'✓':'×')+'</i>').join('')+'</div>')}).join('');
if(!a.wins&&!b.wins)story+=note('Жодної правильної відповіді. Цього разу без нагород.');else if(a.wins===b.wins&&!creative())story+=note('За точністю нічия. Враховано час відповідей без показів і пауз.');
return [gain,story]}
function finishSeries(){ongoing=false;clearInterval(timer);put('ans',run)}
function later(fn,delay){let token=version;setTimeout(()=>{if(token===version&&ongoing)fn()},delay)}
function heading(){return '<div class=trackline>'+range(total()).map(i=>'<i class="'+(i===stage?'current':i<stage?run.log[i]?'yes':'no':'')+'"></i>').join('')+'</div>'}
function nextTrial(){
version++;if(stage>=total())return finishSeries();
chosen=[];cells=[];lock=true;question=buildTrial();
let top=prefix+heading()+'<div class=pace id=pace>'+pace()+'</div>';show(r+'trial'+stage,top+'<div id=trial></div>');
if(question.preview!==undefined){let t=question.delay;$('trial').innerHTML=card('Запам’ятай • '+(stage+1)+' / '+total(),question.head||'Увага!',question.preview+'<div class=drain style="animation-duration:'+t+'ms"></div>');if(question.animate)question.animate();later(openAnswer,t)}
else openAnswer()}
function openAnswer(){
let q=question;chosen=[];lock=false;
$('trial').innerHTML=card((stage+1)+' / '+total()+'   •   '+run.wins+' ✓',q.title,(q.body||'')+(q.custom||'<div id=choices class="tiles '+(q.style||'')+'" style="grid-template-columns:repeat('+(q.cols||2)+',minmax(0,1fr))">'+q.opts.map((x,i)=>'<button id="opt'+i+'" onclick="tapChoice('+i+')">'+x+'</button>').join('')+'</div>')+'<div id=response></div>');
started=performance.now();if(q.start)q.start()}
function tapChoice(i){
if(lock)return;let q=question;if(q.tap)return q.tap(i);
if(q.multi){
if(q.ordered){chosen.push(i);$('response').innerHTML=wrap(chosen.map(j=>q.opts[j]).join(' → '),'explain')}
else{if(chosen.includes(i)){chosen=chosen.filter(j=>j!==i);$('opt'+i).classList.remove('chosen');return}chosen.push(i)}
$('opt'+i).classList.add('chosen');
if(chosen.length===q.multi)judge(q.ordered?chosen.join()==q.right.join():chosen.every(j=>q.right.includes(j)),q.explain);return}
judge(i===q.right,q.explain||'Відповідь: '+q.opts[q.right])}
function judge(ok,explain=''){
if(lock)return;lock=true;clearInterval(timer);let q=question;run.ms+=Math.max(1,Math.round(performance.now()-started));run.log.push(+ok);if(ok)run.wins++;
if(q.opts&&!q.silent){let right=Array.isArray(q.right)?q.right:[q.right];right.forEach(i=>$('opt'+i)?.classList.add('correct'))}
$('response').innerHTML='<div class="verdict '+(ok?'right':'wrong')+'">'+(ok?'✓ Влучно!':'× '+(explain||'Повз'))+'</div>';sound(ok?830:160);
if(ok&&run.wins%3===0)burst(w*.5,h*.36);
localStorage.setItem(progressKey(),JSON.stringify(run));stage++;mine.a[r+':progress']=stage;save();
later(nextTrial,ok?([3,10,12,18,21].includes(kind)?330:630):1800)}
function exact(title,body,correct,alternatives,cols=2){let opts=mix([correct,...alternatives]);return {title,body,opts,right:opts.indexOf(correct),cols,style:'textual'}}
function numberQ(title,body,v){let dif=some([-3,-2,-1,1,2,3].filter(x=>v+x>=0),3);return exact(title,body,v,dif.map(x=>x+v))}
function matrix(a,n,style=''){return '<div class="matrix '+style+'" style="grid-template-columns:repeat('+n+',1fr)">'+a.map((x,i)=>'<span id="sq'+i+'">'+x+'</span>').join('')+'</div>'}
function flashSeq(items,opts,reverse=false){
let n=items.length,delay=stage<2?760:610;
let right=items.map(x=>opts.indexOf(x));if(reverse)right.reverse();
return {head:'Запам’ятай порядок',preview:'<div id=slide></div>',delay:n*delay+180,animate(){items.forEach((x,i)=>later(()=>{$('slide').innerHTML='<div class="flash big">'+x+'</div>'+note((i+1)+' / '+n);sound(400+opts.indexOf(x)*65)},i*delay))},title:reverse?'Від кінця до початку':'Повтори по порядку',opts,cols:3,ordered:true,multi:n,right,explain:right.map(i=>opts[i]).join(' ')}}
function adjacent(i,n){return [i>=n?i-n:-1,i%n?i-1:-1,i%n<n-1?i+1:-1,i<n*(n-1)?i+n:-1].filter(x=>x>=0)}
function route(n,len){let trail=[randomAt(n*n,'origin')];for(let i=1;i<len;i++){let opts=adjacent(trail.at(-1),n).filter(x=>x!==trail.at(-2));trail.push(mix(opts,'hop'+i)[0])}return trail}
function multiGrid(title,opts,n,right,ordered=false){return {title,opts,cols:n,multi:right.length,right,ordered,style:'squares',explain:'Правильно: '+right.map(i=>i+1).join(ordered?' → ':', ')}}
function buildTrial(){
let j=stage,level=Math.floor(j/2),u=(n,k)=>randomAt(n,k),n=4;
switch(kind){
case 0:case 27:{
let lamps=kind===27;n=lamps?3:4;let a=lamps?range(5+j).map(i=>u(9,'lamp'+i)):route(n,5+j),speed=610-j*43;
return {...multiGrid('Повтори '+a.length+' кроків',range(n*n).map(i=>i+1),n,a,true),preview:matrix(range(n*n).map(i=>i+1),n),delay:a.length*speed+340,head:lamps?'Стеж за спалахами':'Куди пішла Лея?',animate(){a.forEach((x,i)=>later(()=>{let el=$('sq'+x);el.classList.add('lit');sound(330+20*x);later(()=>el.classList.remove('lit'),speed*.69)},i*speed+190))}}}
case 1:{
let count=2+level,items=some(faces,16),right=some(range(16),count,'places'),after=items.slice(),fresh=mix(faces.filter(x=>!items.includes(x)),'fresh');right.forEach((x,k)=>after[x]=fresh[k]);
return {...multiGrid('Що змінилося? Обери '+count,after,4,right),preview:matrix(items,4),delay:5200-j*210,head:'Запам’ятай 16 речей'}}
case 3:{
let paint=u(4,'paint'),word=(paint+1+u(3,'word'))%4;
return exact('Якого кольору напис?',wrap('<b style="color:'+pigments[paint]+'">'+inks[word]+'</b>','ink'),inks[paint],inks.filter((_,i)=>i!==paint))}
case 4:{
let [a,b,c]=some(names,3),[x,y,z]=some(['торт','халат','мікрофон','ананас','салат','пилосос','сервіз','плед','самокат','костюм оленя','вазон'],3,'things'),t=10+u(31,'minute'),time=v=>'23:'+v;
let lines=[
[time(t)+' • '+a+' виграє '+x+' в караоке. '+b+' вимагає реванш. О '+time(t+4)+' '+c+' міняє '+y+' на '+x+'. О '+time(t+9)+' Лея забирає '+z+'.','Що в підсумку має '+a+'?',y,x,z,'нічого'],
[a+' і '+b+' збираються піти о '+time(t)+'. Через 6 хвилин '+c+' запускає караоке. Ще через 3 хвилини приходить таксі. Через 7 хвилин водій уже співає.','О котрій приїхало таксі?',time(t+9),time(t+6),time(t+7),time(t+16)],
['У протоколі: '+a+' приносить '+x+', '+b+' — '+y+', '+c+' — '+z+'. Під час танцю '+a+' і '+b+' міняються речами. Потім '+b+' залишає свою річ у таксі.','Що залишили в таксі?',x,y,z,'Нічого'],
['У черзі до фотобудки спершу стоять '+a+', '+b+', '+c+' та Лея. Лея стає першою. Після цього '+a+' та '+c+' міняються місцями.','Хто тепер третій?',b,a,c,'Лея'],
['О '+time(t)+' '+a+' бронює столик на 5 людей. О '+time(t+5)+' '+b+' додає двох. О '+time(t+9)+' '+c+' скасовує три місця. Лея приходить із двома друзями без броні.','На скільки місць залишилася бронь?',4,5,6,7]][j];
return {...exact(lines[1],'',lines[2],lines.slice(3)),preview:wrap(lines[0]),head:'Хроніка вечірки',delay:10500-550*j}}
case 6:{
let opts=some(range(34).map(x=>x+4),8+level,'prices'),target=sum(some(opts,3,'trio'));return {title:'Разом '+target+' грн',body:note('Обери три ціни'),cols:3,opts,tap(i){if(chosen.includes(i)){chosen=chosen.filter(x=>x!==i);$('opt'+i).classList.remove('chosen');return}chosen.push(i);$('opt'+i).classList.add('chosen');let got=sum(chosen.map(x=>opts[x]));$('response').textContent='Сума: '+got;if(chosen.length===3)judge(got===target,'Наприклад: '+some(opts,3,'trio').join(' + '))}}}
case 7:{
let size=4+(j>=2?1:0),a=range(size),fruit=some(a,j?2:1,'fruit'),swaps=5+j,speed=560-34*j,html='<div class=cuprow>'+a.map(i=>'<span id=box'+i+' style="left:'+i*100/size+'%;width:'+100/size+'%">'+(fruit.includes(i)?'🍊':'🎁')+'</span>').join('')+'</div>';
let motions=range(swaps).map(k=>{let [x,y]=some(range(size),2,'swap'+k);[a[x],a[y]]=[a[y],a[x]];return [[a[x],x],[a[y],y]]});
return {...multiGrid('Обери '+fruit.length+' з 🍊',a.map(()=>'🎁'),size,fruit.map(v=>a.indexOf(v))),preview:html,head:'Не випускай з очей',delay:1750+swaps*speed,animate(){later(()=>range(size).forEach(i=>$('box'+i).textContent='🎁'),1200);motions.forEach((pair,k)=>later(()=>pair.forEach(([v,x],idx)=>{let el=$('box'+v);el.style.transition='left '+speed*.85+'ms';el.style.left=x*100/size+'%';el.animate([{transform:'translateY(0)'},{transform:'translateY('+(idx?-29:29)+'px)'},{transform:'translateY(0)'}],speed*.85)}),1480+k*speed))}}}
case 9:{
let order=some(names,4+level),clues=mix(order.slice(1).map((x,i)=>u(2,'side'+i)?x+' сидить справа, '+order[i]+' — поруч зліва':order[i]+' сидить зліва, '+x+' — поруч справа'),'facts'),opts=mix(order,'guests');
return {title:'Зліва направо',body:wrap(clues.join('<br>')),opts,multi:order.length,ordered:true,right:order.map(x=>opts.indexOf(x)),explain:order.join(' → '),style:'textual'}}
case 10:{
let dir=u(4,'dir'),rot=u(j<4?2:4,'rotate'),ar=['↑','→','↓','←'];return {title:['Прямо','Навпаки','Праворуч','Ліворуч'][rot],body:wrap(ar[dir],'big'),opts:ar,right:(dir+[0,2,1,3][rot])%4}}
case 11:{
let start=16+u(11,'bar'),ops=range(4+j).map((_,i)=>(u(6,'num'+i)+1)*(i%2?-1:1)),items=[start,...ops],speed=950-60*j;
return {...numberQ('Скільки келихів?', '',start+sum(ops)),head:'Рахуй у голові',preview:'<div id=slide></div>',delay:items.length*speed+200,animate(){items.forEach((x,i)=>later(()=>{$('slide').innerHTML=wrap((i&&x>0?'+':'')+x,'flash big')},i*speed))}}}
case 12:{
let a=mixStable(faces,'pool').slice(0,5),seq=[a[0],a[1]];for(let k=0;k<total();k++){let prev=seq[k];seq.push(hash('repeat'+k)%2?prev:a.filter(x=>x!==prev)[hash('other'+k)%4])}
let q={title:'Як дві картки тому?',body:wrap(seq[j+2],'big'),opts:['Так','Ні'],right:seq[j]===seq[j+2]?0:1,style:'textual',explain:'Було '+seq[j],silent:true};
if(!j)Object.assign(q,{head:'Перші дві картки',preview:wrap(a[0]+' → '+a[1],'big'),delay:2400});return q}
case 13:case 16:{
let pool=some(faces,kind===13?5+j:6),items=kind===13?mix(pool,'timeline'):range(5+j).map(i=>pool[u(6,'item'+i)]);return flashSeq(items,pool,kind===16)}
case 15:{
let [x,y,z]=some(range(9).map(i=>i+2),3),[a,b,c]=some(faces,3,'math');return numberQ('Скільки вийде?',wrap(a+' + '+a+' = '+2*x+'<br>'+a+' + '+b+' = '+(x+y)+'<br>'+c+' + '+b+' = '+(z+y)+'<hr>'+[a+' × '+b+' + '+c,b+' × '+c+' + '+a,c+' × '+a+' + '+b][j%3]+' = ?','equations'),[x*y+z,y*z+x,z*x+y][j%3])}
case 17:{
let initial=some(range(16),3+level),turns=1+u(3,'rotation'),target=initial.slice();for(let k=0;k<turns;k++)target=target.map(x=>x%4*4+3-Math.floor(x/4));let cmd=['','90° вправо','180°','90° вліво'][turns];
return {...multiGrid(cmd+' • обери '+initial.length,range(16).map(x=>x+1),4,target),head:'Поверни на '+cmd,preview:matrix(range(16).map(i=>initial.includes(i)?'🟢':'·'),4),delay:4600-j*320}}
case 18:{
let pairs=[['🕙🕚','🕙🕛'],['😒😏','😏😒'],['🛒🛍️','🛍️🛒'],['🌗🌓','🌗🌗'],['🙃🙂','🙂🙃'],['🔒🔓','🔓🔒'],['☃️⛄','⛄☃️'],['❤️🧡','🧡❤️'],['♣️♠️','♠️♣️']],pair=pairs[j],size=j<3?12:j<6?16:20,right=u(size,'odd');return {title:'Де інша пара?',opts:range(size).map(i=>pair[+(i===right)]),right,cols:4,style:'odd',explain:'Ряд '+(1+Math.floor(right/4))+', місце '+(1+right%4)}}
case 19:{
let path=route(5,4+j),d=0,commands=path.slice(1).map((x,i)=>{let now=[-5,1,5,-1].indexOf(x-path[i]),delta=(now-d+4)%4;d=now;return ['Прямо','Праворуч','Назад','Ліворуч'][delta]});return {title:'Де фініш?',body:wrap(commands.join(' → ')),opts:range(25).map(i=>i===path[0]?'🚩':i+1),right:path.at(-1),cols:5,style:'squares',explain:'Клітина '+(path.at(-1)+1)}}
case 20:{
let a=some(faces,6+2*level),cards=mix(a.concat(a),'cards'),target=a[u(a.length,'target')];return {...multiGrid('Де обидві '+target+'?',cards.map((_,i)=>i+1),4,range(cards.length).filter(i=>cards[i]===target)),preview:matrix(cards,4),head:'Запам’ятай пари',delay:5200+level*500}}
case 21:{
let mode=u(3,'mode'),symbols=['♥','♦','⬟','★'],a=range(3).map(i=>u(4,'a'+i)),b=a.map((v,i)=>u(2,'b'+i)?v:(v+1+u(3,'d'+i))%4),art=x=>'<span style="color:'+pigments[x[0]]+'">'+symbols[x[1]].repeat(x[2]+1)+'</span>';
return {title:['Колір збігається?','Форма збігається?','Кількість однакова?'][mode],body:wrap(art(a)+'<br>'+art(b),'equations'),opts:['Так','Ні'],right:a[mode]===b[mode]?0:1,style:'textual'}}
case 22:{
let target=2800+u(43,'sec')*100,tol=470-j*65;return {title:(target/1000).toFixed(1)+' с ± '+tol+' мс',body:note('Час уже йде')+wrap('🕰️','big slow'),opts:['Стоп'],cols:1,tap(){let dt=Math.round(performance.now()-started);judge(Math.abs(dt-target)<=tol,'Твій час '+dt+' мс')}}}
case 23:case 24:case 25:case 26:return advanced()
}}
function advanced(){
let j=stage;
if(kind===23){
let n=j<3?3:4,sol=some(range(n*n),2+j),on=new Set(),left=sol.length;
function flip(x){for(let v of [x,...adjacent(x,n)])if(on.has(v))on.delete(v);else on.add(v)}
sol.forEach(flip);if(!on.size)flip(sol.pop());left=sol.length;
function draw(i){return on.has(i)?'💡':'·'}
return {title:'Згаси всі лампи',body:para('<span id=moves>Залишилось ходів: '+left+'</span>'),opts:range(n*n).map(draw),cols:n,style:'squares',solution:sol,tap(i){flip(i);left--;$('moves').textContent='Залишилось ходів: '+left;range(n*n).forEach(k=>{$('opt'+k).textContent=draw(k);$('opt'+k).classList.toggle('glow',on.has(k))});if(!on.size||left===0){sol.forEach(k=>$('opt'+k).classList.add('correct'));judge(!on.size,'Розв’язок підсвічено')}}}}
if(kind===24){
let n=j<2?5:6,walls,dist,goal=n*n-1;
for(let attempt=0;attempt<70;attempt++){
walls=new Set(some(range(goal-1).map(x=>x+1),attempt===69?0:6+j,'walls'+attempt));dist=Array(n*n).fill(Infinity);dist[goal]=0;let q=[goal];while(q.length){let x=q.shift();for(let v of adjacent(x,n))if(!walls.has(v)&&!isFinite(dist[v])){dist[v]=1+dist[x];q.push(v)}}if(isFinite(dist[0]))break}
let x=0,left=dist[0],solution=[];while(x!==goal){x=adjacent(x,n).find(v=>dist[v]===dist[x]-1);solution.push(x)}x=0;
return {title:'Дістанься за '+left+' кроків',body:note('Торкайся сусідньої клітини'),opts:range(n*n).map(i=>i===0?'🐩':i===goal?'🛷':walls.has(i)?'🎄':'·'),cols:n,style:'squares maze',solution,tap(i){if(!adjacent(x,n).includes(i)||walls.has(i))return;$('opt'+x).textContent='🐾';x=i;$('opt'+x).textContent='🐩';left--;if(goal===x||dist[x]>left){solution.forEach(v=>$('opt'+v).classList.add('correct'));judge(goal===x,'Коротший шлях підсвічено')}}}}
if(kind===25){
let weights=some(range(21).map(x=>x+3),5+j),diff=sum(weights.slice(0,Math.ceil(weights.length/2)))-sum(weights.slice(Math.ceil(weights.length/2)));let opts=mix([...weights,Math.abs(diff)],'packs');if(!diff){opts=mix(weights,'packs')}
let half=sum(opts)/2,solution;for(let mask=1;mask<1<<opts.length;mask++){let ids=range(opts.length).filter(x=>mask>>x&1);if(sum(ids.map(i=>opts[i]))===half){solution=ids;break}}
return {title:'По '+half+' кг на бік',body:wrap('<span id=kg>0 кг ↔ '+2*half+' кг</span>'),opts,cols:3,solution,tap(i){$('opt'+i).classList.toggle('chosen');chosen=chosen.includes(i)?chosen.filter(x=>x!==i):chosen.concat(i);let a=sum(chosen.map(x=>opts[x]));$('kg').textContent=a+' кг ↔ '+(2*half-a)+' кг';if(a===half)judge(true);else $('response').innerHTML=btn('Здатися','revealBalance()')}}}
let group=some(names,4+Math.floor(j/2)),time=25+randomAt(20,'minute'),inRoom=some(range(group.length),1+randomAt(group.length-1,'guests'),'inside');
let rows=group.map((x,i)=>{let early=randomAt(2,'early'+i),gap=1+randomAt(6,'gap'+i),a=inRoom.includes(i)?time-gap:early?time-gap-6:time+gap,b=inRoom.includes(i)?time+1+randomAt(6,'end'+i):early?time-gap:time+gap+6;return '<p><b>'+x+'</b> &nbsp; 23:'+a+' – 23:'+b+'</p>'});
return {head:'Хто був о 23:'+time+'?',preview:rows.join(''),delay:7600-j*440,title:'О 23:'+time+' у залі були…',body:note('Обери '+inRoom.length),opts:group,multi:inRoom.length,right:inRoom,explain:inRoom.map(i=>group[i]).join(', '),style:'textual'}}
function revealBalance(){if(lock)return;question.solution.forEach(i=>$('opt'+i).classList.add('correct'));judge(false,'Варіант: '+question.solution.map(i=>question.opts[i]).join(' + '))}
let icons=[];
function addIcon(i){if(i<0)icons.pop();else if(icons.length<4)icons.push(emojis[i]);$('phrase').textContent=icons.join(' ')+' ＋'.repeat(4-icons.length)}
function sendIcons(){if(icons.length===4)clue(icons.join(''));else $('warn').textContent='Потрібно 4 емодзі'}
function sceneChoices(i,j){let g=groups[kind],line=g[(hash('scenes')+j+i*2)%g.length];return line.split('|')}
function sceneIndex(i,j){return hash('answer'+i+'/'+j)%4}
function task(i){return sceneChoices(i,stage)[sceneIndex(i,stage)]}
function clue(x){put('art'+stage,x)}
function showParty(){
for(stage=0;stage<total();stage++){
let k='art'+stage,g='pick'+stage,tag='Сцена '+(stage+1)+' із '+total(),key='scene'+stage,first=(r+stage)%2;
let detail='<details class=paper><summary>З чим можуть сплутати?</summary>'+sceneChoices(me,stage).filter(x=>x!==task(me)).map(x=>para(x)).join('')+'</details>';
if(my(k)===undefined){
if(kind===2){if(page(key,card(tag,task(me),note('Намалюй без літер')+detail+'<canvas id=pad width=600 height=420></canvas><div class=row>'+btn('Стерти','wipe()')+go('Надіслати','sendArt()')+'</div><div id=warn></div>')))drawPad();return}
if(kind===8){if(page(key,card(tag,task(me),note('Використай рівно 4 емодзі')+detail+'<div id=phrase class=paper>＋ ＋ ＋ ＋</div><div class=emojis>'+emojis.map((x,i)=>btn(x,'addIcon('+i+')')).join('')+'</div><div class=row>'+btn('Стерти','addIcon(-1)')+go('Надіслати','sendIcons()')+'</div><div id=warn></div>')))icons=[];return}
if(kind===14){page(key,card(tag,task(me),para('Рівно три слова, без слів із назви.')+detail+'<input id=hint maxlength=52 placeholder="Твоя підказка"><div id=warn></div>'+go('Надіслати','taboo()')));return}
if(me!==first&&!their(k)){page(key+'watch',card(tag,'Дивись на '+nameOf(other),leia+para('Запам’ятай сцену. Потім твоя черга показувати.')));return}
page(key,card(tag,task(me),detail+para('Зіграй сцену без слів. Потім натисни кнопку.')+go('Показано!','clue(1)')));return}
if(!their(k)){page(key+'hold',card(tag,kind===5?'Дивись на '+nameOf(other):'Ще мить…',leia+note(kind===5?'Запам’ятай, що показує партнер.':'Чекаємо на сцену другого гравця.')));return}
if(my(g)===undefined){let content=kind===2?sketch(their(k)):kind===5?'':wrap(esc(their(k)));page(key+'guess',card(tag,'Що показує '+nameOf(other)+'?',content+sceneChoices(other,stage).map((x,i)=>btn(x,"put('"+g+"',"+i+")")).join('')));return}
if(their(g)===undefined){page(key+'pending',card(tag,'Відповідь прийнято',leia));return}
if(!my('next'+stage)){let hit=my(g)===sceneIndex(other,stage);page(key+'revealed',card(tag,hit?'Вгадано!':'Майже!',para('Завдання '+nameOf(other)+': '+task(other))+wrap('Твоя сцена: '+task(me)+'<br>'+nameOf(other)+(their(g)===sceneIndex(me,stage)?' вгадує ✓':' не вгадує ×'))+go(stage===3?'До результатів':'Наступна сцена','put("next"+stage,1)'.replaceAll('"',"'").replace('stage',String(stage)))));return}
}
let flags=range(total()).map(j=>+(my('pick'+j)===sceneIndex(other,j)));put('ans',{wins:sum(flags),log:flags,ms:0})}
function highlights(){let items=[];for(let j=0;j<r;j++)for(let i of [0,1])for(let k=0;k<4;k++){let art=players[i].a[j+':art'+k];if(typeof art==='string')items.push(wrap(nameOf(i)+(/^[0-9,;-]+$/.test(art)?sketch(art):para(esc(art)))))}return items.length?'<details><summary>Ваша виставка</summary>'+items.join('')+'</details>':''}

function mixStable(a,key){return a.slice().sort((a,b)=>hash(key+a)-hash(key+b))}
render();if(room&&mine.name)connect();
setInterval(()=>{if(foe.name)$('notice').textContent=Date.now()-last>8500?'Відновлюємо зв’язок… Тримайте обидві вкладки відкритими.':''},2000)