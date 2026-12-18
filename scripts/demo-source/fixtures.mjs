const day = (offset=0, hour=0, minute=0) => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate()+offset, hour, minute).getTime();
};
const pad = n => String(n).padStart(2,'0');
const localKey = stamp => {
  const d=new Date(stamp);
  return [d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-');
};
export const demoUser = Object.freeze({id:'timey-demo',username:'Демо Timey',role:'user'});
const specs=[
  [1,'Студия «Контур»','#a68bec'],
  [2,'Бюро «Маяк»','#62bcd0'],
  [3,'Кофейня «Утро»','#eb9a82'],
  [4,'Издательство «Поля»','#8bbf91'],
];
const clients=specs.map(([id,name,color])=>({id,name,color,createdAt:day(-45)}));
const definitions=[
  ['Моушн для бренда',1,720,'fixed',true,false,false],
  ['Лендинг для Маяка',2,55,'hour',true,false,false],
  ['3D-пакшот кофе',3,480,'fixed',true,false,false],
  ['Обложка журнала',4,360,'fixed',true,false,false],
  ['Айдентика кофейни',3,560,'fixed',false,false,false],
  ['Заставка для подкаста',1,300,'fixed',false,true,true],
  ['Каталог весенней серии',4,420,'fixed',false,true,true],
];
const projects=definitions.map(([name,clientId,rate,billingType,pinned,archived,completed],i)=>({
  id:i+1,name,clientId,color:clients[clientId-1].color,clientName:clients[clientId-1].name,
  rate,billingType,currency:'BYN',pinned,archived,completed,paymentReceived:archived,paid:true,
  projectType:'billable',archivedAt:archived?day(-i-5):null,completedAt:completed?day(-i-6):null,
  startDate:localKey(day(-22-i)),createdAt:day(-24-i),notes:[
    'Короткий ролик для запуска новой айдентики. Сначала согласуем аниматик.',
    'Главная, блок с кейсами и адаптация под телефон.',
    'Три ракурса и короткая петля для соцсетей.',
    'Два варианта композиции и подготовка обложки к печати.',
  ][i] || 'Демонстрационный проект.',
}));
function snapshot(){
  const blocks=[[1,0,7,20,49],[2,0,8,10,37],[3,0,9,5,72],[4,0,10,22,26],[1,-1,11,0,123],[2,-2,10,0,87],[3,-3,11,30,142],[4,-4,13,20,64],[5,-5,10,0,95],[1,-6,9,30,166],[2,-3,15,0,56],[4,-2,15,30,83],[6,-13,9,0,290],[7,-18,10,0,340]];
  return blocks.map(([projectId,d,h,m,len],i)=>{
    const p=projects[projectId-1],startTime=day(d,h,m);
    return {id:i+1,projectId,startTime,endTime:startTime+len*60000,date:localKey(startTime),projectName:p.name,projectColor:p.color,clientName:p.clientName};
  });
}
function range(entries,q,start='start',end='end'){
  const low=q.has(start)?+q.get(start):-Infinity, high=q.has(end)?+q.get(end):Infinity;
  return entries.filter(e=>e.startTime<high&&e.endTime>low);
}
function totals(entries,q){
  const low=q?.has('start')?+q.get('start'):-Infinity,high=q?.has('end')?+q.get('end'):Infinity;
  const out={};
  for(const e of entries){
    if(q?.has('clientId')&&projects[e.projectId-1].clientId!==+q.get('clientId')) continue;
    out[e.projectId]=(out[e.projectId]||0)+Math.max(0,Math.floor((Math.min(e.endTime,high)-Math.max(e.startTime,low))/1000));
  }
  return out;
}
const sum=xs=>xs.reduce((a,b)=>a+b,0);
function statistics(entries,q){
  const scoped=range(entries,q),all=totals(scoped,q),ccy=q.get('currency'),factor={BYN:1,USD:0.31,EUR:0.28,RUB:27}[ccy]??1;
  const byProject=projects.filter(p=>all[p.id]).map(p=>({projectId:p.id,name:p.name,color:p.color,clientName:p.clientName,seconds:all[p.id]}));
  const series={};
  for(const e of scoped){
    const key=q.get('bucket')==='hour'?pad(new Date(e.startTime).getHours()):q.get('bucket')==='month'?e.date.slice(0,7):e.date;
    const row=series[key]??={key,total:0,byProject:{}};
    const seconds=(e.endTime-e.startTime)/1000;
    row.byProject[e.projectId]=(row.byProject[e.projectId]||0)+seconds;
    row.total+=seconds;
  }
  const periodSeconds=sum(Object.values(all));
  const activeIncome=sum(projects.filter(p=>!p.archived&&all[p.id]).map(p=>p.billingType==='hour'?p.rate*all[p.id]/3600:p.rate))*factor;
  const totalIncome=sum(projects.filter(p=>p.paymentReceived&&all[p.id]).map(p=>p.rate))*factor;
  const longest=[...byProject].sort((a,b)=>b.seconds-a.seconds)[0];
  return {byProject,series:Object.values(series),cards:{
    projectCount:projects.filter(p=>!p.archived&&!p.completed).length,clientCount:clients.length,
    todaySeconds:sum(Object.values(totals(range(entries,q,'todayStart','todayEnd')))),periodSeconds,totalIncome,activeIncome,
    favName:longest?.name,favColor:longest?.color,favRatio:longest?projects[longest.projectId-1].rate*3600/longest.seconds*factor:0,
    longestName:longest?.name,longestSeconds:longest?.seconds,longestColor:longest?.color,
    myHourlyRate:periodSeconds?(totalIncome+activeIncome)*3600/periodSeconds:0,
  }};
}
const json=(body,status=200)=>Response.json(body,{status});
export async function demoApi(input,options={}){
  if((options.method||'GET').toUpperCase()!=='GET') return json({error:'Демо доступно только для просмотра.'},403);
  const raw=typeof input==='string'?input:input?.url;
  if(!raw?.startsWith('/api/')) return json({error:'Not available in demo'},404);
  const {pathname:p,searchParams:q}=new URL(raw,'https://demo.invalid');
  const entries=snapshot();
  if(p==='/api/bootstrap')return json({projects,clients,active:null,today:range(entries,q,'todayStart','todayEnd')});
  if(p==='/api/workspace')return json({projects,clients,totals:totals(entries)});
  if(p==='/api/projects')return json(projects);
  if(p==='/api/clients')return json(clients);
  if(p==='/api/time-entries/totals')return json(totals(entries,q));
  if(p==='/api/time-entries/active')return json(null);
  if(p==='/api/time-entries')return json(range(entries,q));
  if(p==='/api/stats')return json(statistics(entries,q));
  if(p==='/api/day-widget')return json({mode:'quota'});
  if(p==='/api/daily-quota')return json([]);
  if(p==='/api/announcements')return json({items:[]});
  if(p==='/api/auth/settings')return json({emailEnabled:true});
  if(p==='/api/auth/email/status')return json({email:'demo@example.com',verified:true});
  const item=p.match(/^\/api\/(projects|clients)\/(\d+)$/);
  if(item)return json((item[1]==='projects'?projects:clients).find(x=>x.id===+item[2])||null);
  return json({error:'Not available in demo'},404);
}
