const $=s=>document.querySelector(s), main=$('main'), modal=$('dialog'), db=JSON.parse('{"p":{},"food":[],"logs":[],"weights":[],"plans":[]}'),p=db.p
let page=0, day, today,week, actions=[], chosen='', tab=0
const date=(offset=0,d=new Date)=>{d.setDate(d.getDate()+offset);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,0),String(d.getDate()).padStart(2,0)].join('-')},fmt=d=>d.split('-').reverse().join('/'),esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),icon=n=>'<svg data-lucide="'+n+'"></svg>', badge=(n,c='')=>'<i class="'+c+'">'+icon(n)+'</i>',btn=(label,fn,c='')=>'<button type=button class="'+c+'" onclick="actions['+(actions.push(fn)-1)+']()">'+label+'</button>',link=(l,f)=>btn(l+icon('arrow-right'),f,'link'),row=(s,c='row')=>'<div class="'+c+'">'+s+'</div>',card=s=>'<article>'+s+'</article>',title=s=>'<h2>'+s+'</h2>',hint=s=>'<small>'+s+'</small>',line=(s,f)=>row(s+(f?btn(icon('trash-2'),f,'danger'):' '),'between line'),save=persist,go=n=>{page=n;tab=0;day=date();render();scrollTo(0,0)},del=(a,x)=>()=>{if(confirm('Excluir este item?')){a.splice(a.indexOf(x),1);save()}},icons=()=>lucide.createIcons()
function field(name,label,v='',options,min=0,max=9999,step='any'){
return '<label>'+label+(Array.isArray(options)?'<select required name="'+name+'">'+(v?'':'<option value="">Selecione</option>')+options.map(o=>'<option '+(o==v?'selected':'')+'>'+esc(o)+'</option>').join('')+'</select>':'<input name="'+name+'" value="'+esc(v)+'" '+(options==='optional'?'':'required ')+(options==='date'?'type=date max="'+date()+'"':options==='text'||options==='optional'?'maxlength=200':'type=number min="'+min+'" max="'+max+'" step="'+step+'"')+'>')+'</label>'}
const fields=s=>row(s,'fields'),num=(k,l,v,min=1,max=999,step=1)=>field(k,l,v,null,min,max,step)
function form(t,s,fn,label='Salvar'){
modal.innerHTML=row(title(t)+btn(icon('x'),()=>modal.close()),'between')+'<form>'+s+'<button class=primary>'+label+'</button></form>'
modal.querySelector('form').onsubmit=e=>{e.preventDefault();let data=Object.fromEntries(new FormData(e.target));for(let i of e.target.querySelectorAll('input[type=number]'))if(i.value)data[i.name]=+i.value;fn(data)}
icons();modal.showModal();modal.scrollTop=0}
const goals=['Emagrecer','Hipertrofia','Definição muscular','Condicionamento','Saúde'],levels=['Sedentário','Leve','Moderado','Intenso','Muito intenso'],days=['Segunda','Terça','Quarta','Quinta','Sexta','Sábado','Domingo'],labels=['Calorias (kcal)','Proteína (g)','Carboidrato (g)','Gordura (g)']
const weight=()=>db.weights.at(-1)?.w||p.w
function calc(){
if(!p.name||!weight())return []
let w=weight(),b=10*w+6.25*p.h-5*p.age+(p.sex==='Masculino'?5:-161),g=b*[1.2,1.375,1.55,1.725,1.9][levels.indexOf(p.level)],k=g*[.9,1.08,.95,1,1][goals.indexOf(p.goal)],pr=Math.min(w*(p.goal==='Saúde'?1.2:1.6),k*.3/4)
return [k,pr,(k*.7-pr*4)/4,k*.3/9,b,g].map(Math.round)}
const targets=()=>db.targets||calc().slice(0,4),total=d=>labels.map((_,i)=>Math.round(db.food.filter(x=>x.d===d).reduce((a,x)=>a+x.values[i],0))),logs=d=>db.logs.filter(x=>x.d===d),count=()=>db.logs.filter(x=>week.includes(x.d)).length
function profile(a=p){form('Perfil • 1 de 2',field('name','Nome',a.name,'text')+fields(num('age','Idade (adultos)',a.age,18,110)+field('sex','Sexo para a fórmula',a.sex,['Feminino','Masculino'])+field('w','Peso (kg)',weight()||a.w,null,20,500)+field('h','Altura (cm)',a.h,null,90,250)),x=>second({...a,...x}),'Continuar')}
function second(a){form('Sua rotina • 2 de 2',field('level','Atividade física',a.level,levels)+field('goal','Objetivo',a.goal,goals)+field('limits','Restrições ou lesões (opcional)',a.limits,'optional')+field('sports','Esportes de interesse (opcional)',a.sports,'optional')+btn('Voltar',()=>profile(a)),x=>{if(weight()!=a.w)addWeight({d:date(),w:a.w});Object.assign(p,a,x);save()},'Confirmar perfil')}
function addWeight(x){db.weights.push(x);db.weights.sort((a,b)=>a.d.localeCompare(b.d))}
function profilePage(){let a=calc();return card(p.name?title(esc(p.name))+'<p>'+[p.age+' anos',p.sex,weight()+' kg',p.h+' cm',p.level,p.goal,p.sports,p.limits].filter(Boolean).map(esc).join(' · ')+'</p>'+btn('Editar perfil',()=>profile()):'<p>Cadastre seus dados para estimar suas necessidades diárias.</p>'+btn('Criar perfil',()=>profile(),'primary'))+(a.length?card(title('Estimativas diárias')+line('IMC '+(weight()/(p.h/100)**2).toFixed(1)+' · TMB '+a[4]+' kcal · Gasto '+a[5]+' kcal')+labels.map((l,i)=>line(l+' '+a[i])).join('')+'<p>Mifflin-St Jeor para adultos, com fator de atividade e ajuste por objetivo. Gorduras representam 30% da energia. Estimativas gerais, sem avaliação clínica.</p>'+link('Ajustar metas',editTargets)):'')+card('<p>Conta de '+esc(user)+'. A cópia JSON contém dados de saúde sem criptografia. Guarde-a em local seguro.</p>'+btn('Baixar cópia JSON',()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db)]));a.download='braz-health.json';a.click()})+btn('Excluir conta',removeAccount,'danger'))}
function upcoming(){for(let i=0;i<36;i++){let d=date(i),x=db.plans.find(x=>scheduled(x,d)&&!logs(d).some(l=>l.id===x.id));if(x)return [x,i===0?'Hoje':i===1?'Amanhã':fmt(d)]}}
function scheduled(x,d){return x.date?x.date===d:days[week.indexOf(d)>=0?week.indexOf(d):(new Date(d+'T12:00').getDay()+6)%7]===x.day}
function home(){
let k=total(today)[0],g=targets()[0],n=upcoming(),pct=g?Math.round(k/g*100):0
return '<section class=hero>'+title(p.name?'Olá, '+esc(p.name.split(' ')[0])+'!':'Boas-vindas ao Braz Health!')+'<p>'+(p.name?'Seu objetivo é '+esc(p.goal.toLowerCase())+'. Planeje o próximo passo da sua semana.':'Complete seu perfil para personalizar suas metas de alimentação e seus treinos.')+'</p>'+btn((p.name?'Planejar treinos':'Criar meu perfil')+icon('arrow-right'),()=>p.name?go(2):profile(),'primary')+'</section>'+
title('Resumo de hoje')+row([
['flame','orange','Calorias',row('<div><span class=big>'+k+'</span> kcal<br>'+hint(g?'Meta de '+g+' kcal':'Meta não definida')+'</div><div class=ring style="--v:'+Math.min(100,pct)+'%"><b>'+pct+'%</b></div>','between'),'Ver alimentação',3],
['dumbbell','purple','Próximo treino','<div><h3>'+(n?esc(n[0].name):'Nenhum agendado')+'</h3>'+hint(n?n[1]:'Organize sua rotina de treinos')+'</div>','Ver treinos',1],
['weight','blue','Peso corporal','<div><span class=big>'+(weight()||'—')+'</span> kg<br>'+hint(weight()?'Último registro em '+fmt(db.weights.at(-1).d):'Sem registros ainda')+'</div>','Ver evolução',4]
].map(([i,c,t,s,l,j])=>card(row(badge(i,c)+'<h3>'+t+'</h3>')+s+link(l,()=>go(j)))).join(''),'grid')+title('Ações rápidas')+row([['utensils','orange','Registrar refeição',()=>foodForm(today)],['dumbbell','purple','Registrar treino',()=>record()],['weight','blue','Registrar peso',measure],['sparkles','','Criar plano',()=>go(2)]].map(([i,c,t,f])=>btn(badge(i,c)+t,f)).join(''),'quick')+title('Sua semana')+card(row('<h3>'+count()+' treinos realizados</h3>'+hint(db.food.filter(x=>week.includes(x.d)).length+' registros alimentares'),'between')+'<p></p>'+row(week.map((d,i)=>'<div>'+hint(days[i].slice(0,3))+'<b class="'+(today===d?'now':'')+'">'+(logs(d).length?'✓ ': '')+d.slice(-2)+'</b></div>').join(''),'week'))}

const foods={'Arroz cozido':[128,2.5,28,.2],'Feijão carioca cozido':[76,4.8,13.6,.5],'Frango grelhado':[159,32,0,2.5],'Ovo cozido':[146,13,.6,9.5],'Banana-prata':[98,1.3,26,.1],'Pão francês':[300,8,59,3],'Queijo minas':[264,17,3,20],'Mamão':[45,.8,12,.1],'Aveia':[394,14,67,8],'Leite integral':[61,3,5,3],'Cuscuz de milho cozido':[113,2,25,.7],'Mandioca cozida':[125,.6,30,.3],'Patinho grelhado':[219,36,0,7],'Alface':[15,1,3,.2],'Tomate':[18,1,4,.2],'Azeite':[884,0,0,100],'Batata-doce cozida':[77,.6,18,.1],'Tilápia grelhada':[128,26,0,3]}
const meals=['Café da manhã','Almoço','Lanche','Jantar','Ceia'],models=[[[5,50],[3,50],[7,100]],[[0,100],[1,100],[2,100],[13,50]],[[4,80],[8,20]],[[16,150],[17,120],[14,100]]]
function editTargets(){form('Metas diárias',fields(labels.map((l,i)=>num('v'+i,l,targets()[i],1,15000)).join(''))+hint('Metas manuais ficam fixas até você voltar às estimativas.')+'<p></p>',x=>{db.targets=Object.values(x);save()})}
function addFood(d,m,f,q,values=foods[f]){db.food.push({d,m,f,q,values:values.map(v=>v*q/100)})}
function foodForm(d){form('Registrar refeição',field('d','Data',d,'date')+field('m','Refeição','',meals)+field('f','Alimento','',[...Object.keys(foods),'Outro'])+field('q','Quantidade (g)',100,null,.1)+hint('Valores aproximados por peso da porção pronta.')+'<p></p>',x=>{let finish=(f,v)=>{addFood(x.d,x.m,f,x.q,v);day=x.d;save()};if(x.f==='Outro')form('Por 100 g',field('name','Alimento','','text')+fields(labels.map((l,i)=>field('v'+i,l)).join('')),a=>finish(a.name,labels.map((_,i)=>a['v'+i])));else finish(x.f)})}
function progress(l,v,g){return '<div class=line>'+row('<b>'+l+'</b>'+v+' / '+(g||'—'),'between')+(g?'<progress value="'+v+'" max="'+g+'"></progress>':'')+'</div>'}
function foodPage(){let g=targets(),a=db.food.filter(x=>x.d===day)
return card(row('<input aria-label="Data do diário" style="width:180px" type=date max="'+today+'" value="'+day+'" onchange="if(this.value&&this.value<=today){day=this.value;render()}">'+btn('+ Registrar refeição',()=>foodForm(day),'primary'),'between')+total(day).map((v,i)=>progress(labels[i],v,g[i])).join('')+row(btn('Editar metas',editTargets)+(db.targets&&p.name?btn('Usar estimativas do perfil',()=>{delete db.targets;save()}):''))+
hint(db.targets?'Metas manuais':p.name?'Estimativas do perfil':'Crie seu perfil ou defina metas manuais.'))+title('Diário alimentar')+card(a.map(x=>line(esc(x.m+' · '+x.f+' · '+x.q+' g · '+Math.round(x.values[0])+' kcal'),del(db.food,x))).join('')||'Nenhuma refeição registrada.')+title('Refeições modelo')+models.map((m,i)=>card('<h3>'+meals[i]+'</h3><p>'+m.map(([j,q])=>Object.keys(foods)[j]+' '+q+' g').join(' + ')+'</p>'+btn('Registrar em '+fmt(day),()=>{m.forEach(([j,q])=>addFood(day,meals[i],Object.keys(foods)[j],q));save()}))).join('')+title('Histórico por dia')+card([...new Set(db.food.map(x=>x.d))].sort().reverse().map(d=>line(link(fmt(d)+' · '+total(d)[0]+' kcal',()=>{day=d;render();scrollTo(0,0)}))).join('')||'Sem registros.')}
function measure(){form('Peso e medidas',field('d','Data',today,'date')+field('w','Peso (kg)','',null,20,500)+fields(['Cintura','Quadril','Braço','Peito'].map(k=>'<label>'+k+' (cm)<input type=number min=1 max=400 step=.1 name="'+k+'"></label>').join('')),x=>{addWeight(x);save()})}
function plot(a,u){if(!a.length)return '<p>Registre dados para ver a evolução.</p>'
let v=a.map(x=>x[1]),min=Math.min(...v),max=Math.max(...v),pts=v.map((y,i)=>[v.length===1?150:15+i*270/(v.length-1),110-(y-min)*85/(max-min||1)])
return '<svg class=plot viewBox="0 0 300 140"><polyline fill="none" stroke="#0a9677" stroke-width="3" points="'+pts.join(' ')+'"/>'+pts.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="4" fill="#087560"><title>'+fmt(a[i][0])+' · '+v[i]+u+'</title></circle>'+(!i||i===v.length-1?'<text font-size="11" text-anchor="middle" x="'+x+'" y="'+(y-9)+'">'+v[i]+'</text>':'')).join('')+'</svg>'+row(hint(fmt(a[0][0]))+hint(fmt(a.at(-1)[0])+' · '+u),'between')}
function evolution(){let a=db.weights,g=db.goal||{},w=weight(),r=g.w===g.start?(w===g.w?100:0):Math.max(0,Math.min(100,Math.round((w-g.start)/(g.w-g.start)*100)))
return card(row('<h3>Metas de saúde</h3>'+btn('Definir metas',()=>form('Metas de saúde',num('n','Treinos por semana',g.n,1,21)+(w?field('w','Peso desejado (kg)',g.w,null,20,500):hint('Registre o peso para definir uma meta corporal.')),x=>{db.goal={...x,start:w};save()})),'between')+progress('Treinos nesta semana',count(),g.n)+(g.w&&w?progress(g.start+' → '+g.w+' kg (%)',r,100):''))+card(row('<h3>Peso corporal</h3>'+btn('+ Registrar peso',measure,'primary'),'between')+plot(a.map(x=>[x.d,x.w]),'kg'))+title('Peso e medidas')+card(a.slice().reverse().map(x=>line(fmt(x.d)+' · '+x.w+' kg '+Object.entries(x).filter(([k,v])=>v&&k.length>1).map(([k,v])=>k+' '+v+' cm').join(' · '),()=>{if(confirm('Excluir registro?')){a.splice(a.indexOf(x),1);if(!a.length){delete p.w;if(db.goal)delete db.goal.w};save()}})).join('')||'Sem registros.')}

const library={'Peito':['Flexão na parede','Supino com halteres','Supino reto'],'Costas':['Extensão dorsal no solo','Remada com halteres','Puxada frontal'],'Pernas':['Agachamento livre','Agachamento com halter','Leg press'],'Ombros':['Elevação de braços','Desenvolvimento com halteres','Desenvolvimento na máquina'],'Braços':['Flexão fechada na parede','Rosca alternada','Tríceps na polia'],'Abdômen':['Abdominal curto','Abdominal com halter','Abdominal na máquina'],'Corrida':['Caminhada','Trote leve','Corrida contínua'],'Ciclismo':['Pedalada leve','Pedalada contínua','Giro solto'],'Natação':['Nado leve','Crawl','Costas'],'Tênis':['Deslocamento lateral','Forehand','Backhand'],'Funcional':['Marcha estacionária','Agachamento livre','Polichinelo'],'Alongamento e mobilidade':['Mobilidade de ombros','Mobilidade de quadril','Alongamento de panturrilha']}
const sports=['Musculação',...Object.keys(library).slice(6)],exercises=Object.values(library).flat(),uid=()=>crypto.randomUUID?.()||Date.now()+'-'+Math.random(), desc=e=>esc(e.ex)+' · '+e.s+' × '+e.r+' '+esc(e.unit)+' · '+e.k+' kg · '+e.rest+' s de descanso',summary=x=>'<h3>'+esc(x.name)+'</h3>'+hint(x.date?fmt(x.date):x.d?fmt(x.d):'Toda '+x.day.toLowerCase())+x.list.map(e=>line(desc(e))).join('')
function editor(x,done,log=false){
let a=structuredClone(x),list=a.list
function draw(){
form(log?'Registrar treino':'Editar ficha',field('name','Nome do treino',a.name,'text')+(log?field('d','Realizado em',a.d,'date'):a.date?'<label>Data<input required name=date type=date value="'+a.date+'"></label>':field('day','Dia semanal',a.day,days))+'<datalist id=ex>'+exercises.map(t=>'<option>'+t+'</option>').join('')+'</datalist>'+list.map((e,i)=>'<hr>'+row('<b>Exercício '+(i+1)+'</b>'+(list.length>1?btn('Remover',()=>{read();list.splice(i,1);draw()},'danger'):''),'between')+field('ex'+i,'Exercício',e.ex,'text').replace('<input','<input list=ex')+fields(num('s'+i,'Séries',e.s)+num('r'+i,'Reps ou duração',e.r,1,9999)+field('unit'+i,'Unidade',e.unit||'reps',['reps','min','s','m'])+field('k'+i,'Carga (kg)',e.k??0)+field('rest'+i,'Descanso (s)',e.rest??60))).join('')+btn('+ Exercício',()=>{read();list.push({});draw()})+' ',()=>{read();done(a)},log?'Confirmar realização':'Salvar ficha')
}
function read(){let o=Object.fromEntries(new FormData($('dialog form')));for(let k of ['name','day','date','d'])if(k in o)a[k]=o[k];list.forEach((e,i)=>{for(let k of ['ex','unit','s','r','k','rest'])e[k]=['ex','unit'].includes(k)?o[k+i]:Number(o[k+i])})}
draw()}
function manual(ex=''){editor({name:'Treino '+ 'ABC'[db.plans.length%3],id:uid(),list:[{ex}]},x=>{db.plans.push(x);tab=0;save()})}
function record(x){
if(!x&&db.plans.length)return form('Qual treino?',field('id','Ficha','',['Registro livre',...db.plans.map((x,i)=>(i+1)+' · '+x.name+' · '+(x.date?fmt(x.date):x.day))]),a=>record(db.plans[parseInt(a.id)-1]||{list:[{}]}),'Continuar')
editor({...x,d:today,list:x?.list||[{}]},a=>{delete a.date;delete a.day;db.logs.push(a);save()},true)}
function workouts(){
let a=db.logs.slice().sort((a,b)=>a.d.localeCompare(b.d)),names=[...new Set(a.flatMap(x=>x.list.map(e=>e.ex)))];if(!names.includes(chosen))chosen=names[0]
return row(['Fichas','Biblioteca','Histórico'].map((t,i)=>btn(t,()=>{tab=i;render()},tab===i?'primary':'')).join(''))+'<p></p>'+(tab===0?card(row(btn('+ Criar ficha',()=>manual(),'primary')+btn('Registrar treino',()=>record())+btn('Gerar plano',()=>go(2)))+'<p>Crie fichas A/B/C recorrentes ou agende sessões pelo assistente.</p>')+db.plans.slice().sort((a,b)=>a.date&&b.date?a.date.localeCompare(b.date):days.indexOf(a.day)-days.indexOf(b.day)).map(x=>card(summary(x)+row(btn('Realizar',()=>record(x))+btn('Editar',()=>editor(x,a=>{Object.assign(x,a);save()}))+btn('Excluir',del(db.plans,x),'danger')))).join(''):tab===1?Object.entries(library).map(([k,v],i)=>card('<h3>'+(i<6?'Musculação · ':'')+k+'</h3>'+v.map(t=>row(t+btn('+ Criar ficha',()=>manual(t)),'between line')).join(''))).join(''):card('<h3>Evolução da carga máxima por sessão</h3>'+(chosen?field('exercise','Exercício',chosen,names).replace('<select','<select onchange="chosen=this.value;render()"'):'')+plot(a.filter(x=>x.list.some(e=>e.ex===chosen)).map(x=>[x.d,Math.max(...x.list.filter(e=>e.ex===chosen).map(e=>e.k))]),'kg')+btn('Registrar treino',()=>record()))+a.reverse().map(x=>card(summary(x)+btn('Excluir',del(db.logs,x),'danger'))).join(''))}
let draft,params={}
const levels2=['Iniciante','Intermediário','Avançado'],gear=['Peso corporal','Halteres','Academia completa']
function generate(o){
params=o;draft=[]
let l=levels2.indexOf(o.level),g=goals.indexOf(o.goal),mus=o.sport===sports[0],eq=gear.indexOf(o.gear)
for(let w=0;w<4;w++)for(let j=0;j<o.n;j++){
let list=[],time=+o.time,delta=[0,1,2,-1][w],rest=[45,90,60,45,60][g],sets=Math.min(2+l,Math.max(1,Math.floor(time*60/(3*(rest+45)))))
if(mus){
let groups=Object.values(library).slice(0,6),size=Math.min(6,Math.floor(time*60/(sets*(rest+45))))
for(let i=0;i<size;i++)list.push({ex:groups[(i+2*j)%6][eq],s:sets,r:[12,8,10,14,10][g]+l+delta,unit:'reps',rest,k:0})
}else{
let items=library[o.sport],mins=Math.floor((time-2)*Math.min(1,.69+l*.07+delta*.07+g*.01))
items.forEach((ex,i)=>list.push({ex,s:1,r:i===1?mins-2*Math.floor(mins/4):Math.floor(mins/4),unit:'min',rest:i===2?0:60,k:0}))
}
draft.push({id:uid(),name:'S'+(w+1)+' · '+o.sport+' '+ 'ABC'[j%3],date:date(w*7+Math.floor(j*7/o.n)),list})
}
render()}
function assistant(){
let n=upcoming(),k=targets()[0],left=k-total(today)[0]
let context=(p.goal?'Objetivo atual: '+esc(p.goal)+'. ':'')+(p.sports?'Interesses: '+esc(p.sports)+'. ':'')+(p.limits?'<b>Restrições informadas: '+esc(p.limits)+'. O gerador não avalia lesões. Revise com um profissional antes de treinar.</b>':'')
if(draft)return card(title('Revise as 4 semanas')+'<p>'+esc(params.goal+' · '+params.level+' · até '+params.time+' min · '+params.gear)+'. Aumente gradualmente nas semanas 2 e 3 e reduza na 4. A carga começa em 0 kg. Ajuste ao seu nível. '+context+'</p>'+row(btn('Confirmar e adicionar fichas',()=>{db.plans.push(...draft);draft=null;page=1;tab=0;save()},'primary')+btn('Descartar proposta',()=>{draft=null;render()})))+draft.map(x=>card(summary(x)+btn('Editar proposta',()=>editor(x,a=>{Object.assign(x,a);modal.close();render()})))).join('')
return card(row(badge('sparkles')+'<h3>Assistente pessoal</h3>')+'<p>'+context+' Sugestões por regras locais. Nada será salvo sem sua confirmação.</p><form id=ask><label>Pergunte sobre seu peso, IMC, macros ou treinos<input required maxlength=180 name=q placeholder="Quanto consumi de proteína hoje?"></label><button>Consultar meus dados</button><p id=reply aria-live=polite></p></form>'+[['Qual é meu próximo treino?',n?esc(n[0].name)+' · '+n[1]:'Sem treino agendado nos próximos 36 dias.'],['Como estão minhas metas?',count()+' treinos nesta semana. '+(k?Math.abs(left)+' kcal '+(left>=0?'restantes hoje.':'acima da meta hoje.'):'Complete o perfil para calcular as metas.')]].map(([q,a])=>'<details><summary>'+q+'</summary>'+a+'</details>').join(''))+title('Planejar quatro semanas')+card('<form id=guide>'+fields(field('goal','Objetivo',params.goal||p.goal,goals)+field('level','Nível',params.level,levels2)+num('n','Dias por semana',params.n,1,7)+num('time','Minutos por sessão',params.time,15,180)+field('sport','Esporte',params.sport||sports.find(s=>p.sports?.toLowerCase().includes(s.toLowerCase())),sports)+field('gear','Equipamento de musculação',params.gear,gear))+'<p>Início hoje. Para outras modalidades, use o equipamento próprio do esporte em local seguro. O tempo inclui pausas e espaço para aquecimento e volta à calma.</p><button class=primary>Gerar proposta</button></form>')}
const pages=['Hoje','Treinos','Assistente','Comida','Evolução','Perfil'],brand=()=>icon('heart-pulse')+'Braz Health'
function render(){
today=date();week=days.map((_,i)=>date(i-(new Date().getDay()+6)%7));actions=[]
$('.brand').innerHTML=brand();$('nav').innerHTML=pages.map((s,i)=>btn(icon(['house','dumbbell','sparkles','utensils','chart-no-axes-combined','user-round'][i])+s,()=>go(i),page===i?'active':'')).join('')
main.innerHTML='<div class="mobile brand">'+brand()+'</div><header class=between><h1>'+pages[page]+'</h1><span class=row>'+icon('calendar-days')+new Date().toLocaleDateString('pt-BR',{weekday:'long',month:'long',day:'numeric'}).replace(/^./,x=>x.toUpperCase())+'</span>'+btn('Sair',logout)+'</header>'+[home,workouts,assistant,foodPage,evolution,profilePage][page]()+'<footer>Braz Health não substitui médico, nutricionista ou educador físico. Dados criptografados na sua conta.</footer>'
if($('#ask'))$('#ask').onsubmit=e=>{e.preventDefault();$('#reply').textContent=answer(e.target.q.value)}
if($('#guide'))$('#guide').onsubmit=e=>{e.preventDefault();generate(Object.fromEntries(new FormData(e.target)));scrollTo(0,0)}
icons()}
setInterval(()=>{if(active&&today!==date()&&!modal.open)go(page)},30000)

function answer(q){
let s=q.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''),a=calc(),g=targets(),t=total(today),n=upcoming()
if(/lesao|dor|restric/.test(s))return (p.limits||'Sem restrições registradas.')+' Procure orientação profissional antes de adaptar um treino.'
if(/imc|tmb|gasto/.test(s))return a.length?'IMC '+(weight()/(p.h/100)**2).toFixed(1)+', TMB '+a[4]+' kcal e gasto diário '+a[5]+' kcal. São estimativas.':'Complete seu perfil para calcular as estimativas.'
if(/peso|emagrec/.test(s))return weight()?'Peso mais recente de '+weight()+' kg. Variação desde o primeiro registro de '+(weight()-db.weights[0].w).toFixed(1)+' kg.':'Você ainda não registrou seu peso.'
if(/prote|carbo|gordura|macro|comida|caloria|refeicao|kcal/.test(s))return labels.map((l,i)=>l+' — '+t[i]+(g[i]?' de '+g[i]:' sem meta')).join(' · ')
if(/treino|semana|plano/.test(s))return 'Sessões concluídas nesta semana — '+count()+(db.goal?' de '+db.goal.n:'')+'. '+(n?'Próximo treino — '+n[0].name+' ('+n[1]+').':'Sem sessões previstas nos próximos 36 dias.')
return 'Posso consultar peso, IMC, gasto diário, restrições, calorias, macros e treinos. Para montar uma rotina, use o formulário abaixo.'
}
const enc=new TextEncoder(),hex=a=>Array.from(new Uint8Array(a),x=>x.toString(16).padStart(2,'0')).join('')
let account,key,rev,user,active=false
async function derive(name,password){
account=hex(await crypto.subtle.digest('SHA-256',enc.encode('BrazHealth:v1:'+name)))
const material=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveBits'])
const bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc.encode(account),iterations:600000},material,256)
const base=await crypto.subtle.importKey('raw',bits,'HKDF',false,['deriveBits'])
const part=info=>crypto.subtle.deriveBits({name:'HKDF',hash:'SHA-256',salt:enc.encode(account),info:enc.encode(info)},base,256)
key=await crypto.subtle.importKey('raw',await part('records'),'AES-GCM',false,['encrypt','decrypt'])
}
async function seal(){
let iv=crypto.getRandomValues(new Uint8Array(12)),bytes=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,enc.encode(JSON.stringify(db))))
let s=String.fromCharCode(...iv)
for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192))
return btoa(s)
}
async function unpack(payload){
let bytes=Uint8Array.from(atob(payload),c=>c.charCodeAt(0))
return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12)},key,bytes.slice(12))))
}
function screen(titleText,content,label,submit,links=[]){
document.body.className='locked'
main.innerHTML='<section class=hero>'+title('Braz Health')+'<p>Seu espaço para cuidar da saúde.</p></section>'+card(title(titleText)+'<form id=access>'+content+'<p id=error role=alert></p><button class=primary>'+label+'</button></form>'+links.map(([t],i)=>'<p></p><button id=b'+i+'>'+t+'</button>').join(''))+'<footer>O aplicativo não substitui profissionais de saúde.</footer>'
links.forEach(([,f],i)=>$('#b'+i).onclick=f)
$('#access').onsubmit=async e=>{
e.preventDefault();main.inert=true
try{await submit(Object.fromEntries(new FormData(e.target)))}
catch(err){if($('#error'))$('#error').textContent=err.message||'Falha de conexão.'}
finally{main.inert=false}
}
}
const pass=(k,l)=>'<label>'+l+'<input name="'+k+'" type=password minlength=12 maxlength=200 required autocomplete="new-password"></label>'
async function offerGoogle(){
const form=$('#access')
try{
const response=await fetch(new URL('/auth/v1/settings',sb.supabaseUrl),{headers:{apikey:sb.supabaseKey},signal:AbortSignal.timeout(8000)})
if(!response.ok||!(await response.json()).external?.google||!form.isConnected)return
const button=document.createElement('button')
button.type='button'
button.textContent='Continuar com Google'
button.onclick=()=>screen('Entrar com Google','<p>Escolha sua conta Google para entrar ou criar um perfil. O Braz Health guarda seus registros criptografados no Supabase até você excluir a conta. Você precisará da sua chave pessoal para desbloqueá-los.</p><label class=row><input type=checkbox required style="width:22px">Tenho 18 anos ou mais e autorizo o armazenamento.</label>','Escolher conta Google',async ()=>{
const {error}=await sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+'/',queryParams:{prompt:'select_account'}}})
if(error)throw Error('Não foi possível abrir o Google. Tente novamente.')
},[['Voltar',()=>login()]])
form.before(button)
}catch{ /* O login por e-mail continua disponível. */ }
}
function login(mode='login',message=''){
let create=mode==='create',reset=mode==='reset'
screen(create?'Criar conta':reset?'Recuperar senha':'Entrar','<p>'+esc(message)+'</p><label>E-mail<input name=email type=email required autocomplete=email></label>'+(reset?'':pass('secret','Senha da conta (mínimo 12 caracteres)'))+(create?pass('repeat','Repita a senha')+'<p>Seus registros serão criptografados e guardados no Supabase até você excluir a conta. Após confirmar seu e-mail, crie uma chave pessoal para desbloquear seus dados.</p><label class=row><input type=checkbox required style="width:22px">Tenho 18 anos ou mais e autorizo o armazenamento.</label>':''),create?'Cadastrar':reset?'Enviar link':'Entrar',async ({email,secret,repeat})=>{
if(create&&repeat!==secret)throw Error('As senhas precisam ser iguais.')
let data={email,password:secret},redirectTo=location.origin+'/'
let r=reset?await sb.auth.resetPasswordForEmail(email,{redirectTo}):create?await sb.auth.signUp({...data,options:{emailRedirectTo:redirectTo}}):await sb.auth.signInWithPassword(data)
if(r.error)throw Error('Confira os dados, a confirmação do e-mail e o limite de envios. Tente novamente.')
if(!r.data.session)return login('login','Verifique seu e-mail para continuar. Confira também a pasta de spam.')
await unlock(r.data.session.user.id)
},create||reset?[['Voltar',()=>login()]]:[['Criar conta',()=>login('create')],['Esqueci minha senha',()=>login('reset')]])
if(!reset)offerGoogle()
}
const vault=()=>sb.from('health_vaults')
async function unlock(id){
user=id
let {data,error}=await vault().select('rev,payload').eq('owner_id',user).maybeSingle()
if(error)throw Error('Não foi possível ler seus dados. Verifique a configuração do Supabase.')
screen(data?'Desbloquear registros':'Proteger seus registros','<p>Use uma frase diferente da senha de acesso. Guarde-a em local seguro. Recuperar a senha do e-mail não recupera esta chave.</p>'+pass('phrase','Chave pessoal (mínimo 12 caracteres)')+(data?'':pass('repeat','Repita a chave')),data?'Desbloquear':'Criar chave',async ({phrase,repeat})=>{
if(!data&&repeat!==phrase)throw Error('Chaves diferentes.')
await derive(id,phrase)
if(data){
let a
try{a=await unpack(data.payload)}catch{throw Error('Chave incorreta ou registro inválido.')}
Object.assign(p,a.p);Object.assign(db,a,{p});rev=data.rev
}else{
let r=await vault().insert({owner_id:id,payload:await seal()}).select('rev').single()
if(r.error)throw Error('Não foi possível iniciar a conta. Saia e tente novamente.')
rev=r.data.rev
}
active=true;document.body.className='';go(0)
},[['Sair',logout]])
}
async function persist(){
modal.close();document.body.inert=true
try{
let next=crypto.randomUUID()
let r=await vault().update({payload:await seal(),rev:next}).eq('owner_id',user).eq('rev',rev).select('rev').single()
if(r.error)throw Error()
rev=next;render()
}catch{alert('Alteração não confirmada. Verifique a conexão ou se houve edição em outro dispositivo. Entre novamente.');logout()}
finally{document.body.inert=false}
}
function logout(){active=false;document.body.replaceChildren();location.replace(location.origin+'/')}
async function removeAccount(){
if(!confirm('Excluir a conta e todos os registros definitivamente?'))return
let r=await sb.rpc('delete_my_braz_account')
if(r.error)return alert('Não foi possível excluir a conta.')
logout()
}
window.addEventListener('pageshow',e=>{if(e.persisted)logout()})
async function start(){
const recovery=new URLSearchParams(location.hash.slice(1)).get('type')==='recovery'
const {data:{session}}=await sb.auth.getSession()
history.replaceState(null,'','/')
if(!session)return login()
if(recovery)return screen('Redefinir senha',pass('password','Nova senha de acesso (12 caracteres ou mais)')+pass('repeat','Repita a senha'),'Salvar',async ({password,repeat})=>{
if(password!==repeat)throw Error('Senhas diferentes.')
if((await sb.auth.updateUser({password})).error)throw Error('Falha ao alterar a senha.')
logout()
})
await unlock(session.user.id)
}
start().catch(()=>login('login','Erro ao conectar. Tente novamente.'))
