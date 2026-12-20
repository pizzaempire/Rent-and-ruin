/* Rent & Ruin v0.1.0 — deterministic, serializable simulation, independent of the UI. */
(function(root){
'use strict';
const VERSION='0.1.0', LIMIT=480, DIFFICULTIES={Easy:200000,Medium:120000,Hard:80000};
const DISTRICTS=[
['Rexdale',1,16,1],['Brampton',2,14,1.12],['Mississauga',2,14,1.6],['Woodbridge',2,13,1.7],['Etobicoke',2,14,1.4],['North York',2,16,1.36],
['York',3,13,1.3],['Parkdale',3,12,1.2],['Downtown',3,16,2.4],['Yorkville',3,12,3.3],['Markham',3,14,1.65],['Scarborough',3,14,1.22],['East York',3,12,1.45]];
const TYPES={
'Condo':{price:230000,rent:1900,units:1,max:1,fee:.01},
'Townhouse':{price:275000,rent:2350,units:1,max:1,fee:0},
'Detached house':{price:315000,rent:2700,units:1,max:3,fee:0},
'Mansion':{price:850000,rent:6100,units:1,max:1,fee:0},
'Low-rise apartment':{price:660000,rent:1450,units:3,max:5,fee:0},
'High-rise apartment':{price:1650000,rent:1700,units:8,max:12,fee:0}};
const RIVALS=[
['Sterling Residential Group','Charles & son Sterling','Regulations keep the amateurs out.',1],
['Tony Moretti','Tony Moretti','It’s like pizza, kid. Never pay for extra toppings.',-1],
['Lucky Lou','Lucky Lou','Let the chips fall where they will, slick.',-1],
['Ricky Romano','Ricky Romano','Keep the neighbourhood classy.',1],
['Evelyn Ledger','Evelyn Ledger','Show me the numbers. The good ones.',0],
['Brooks & Bricks','Samantha Brooks','A little paint can fix absolutely anything.',1],
['Raj Malhotra','Raj Malhotra','I think everyone else has a point.',0],
['Chad Cashwell','Chad Cashwell','That’s communism, bro.',-1],
['Margaret Whitmore','Margaret Whitmore','Cucumbers. Obviously.',1],
['Northline Properties','Natalie Cross','Let me ask HatGMT.',0],
['Ironbrick Holdings','Frank Doyle','More paperwork. Wonderful.',-1],
['Bill & Lucy','Bill & Lucy','Bill says no. Lucy says we should talk.',0],
['Emily Chen','Emily Chen','Tenants deserve a fair shake.',1],
['Dave McKenzie','Dave McKenzie','Another woke regulation.',-1],
['Susan Bennett','Susan Bennett','Housing is about people.',1]];
const MANAGERS=[
['Doug Goodenough',2500,20,'Junior • loyal, still learning',3,250],
['Penny Pincher',2500,20,'Junior • savings first; computers last',2,250],
['Brad Chillingworth',4000,45,'Experienced • tenant relations',4,500],
['Marin Clipboard',4000,45,'Experienced • administration, not maintenance',2,500],
['Tiffany Sparkles',6000,80,'Senior • marketing and occupancy',4,1000],
['Marcus Sterling',9000,140,'Executive • portfolio optimization',5,2000]];
const AGENTS=[['Max','Balanced • from Bellhaven'],['Gloria','Conservative • small dog included'],['Independent agent','Aggressive • more listings, more bidding pressure']];
const MAYORS=[['Grant','POO',5,'Higher rent cap, lower transfer fee'],['Victoria','POO',Infinity,'Remove rent cap, reduce property tax'],['Anita','PEE',0,'Rent freeze, $1,000 tenant relief'],['Walter','PEE',1,'1% rent cap, mandatory snow service']];
const TENANT_TYPES=[['Reliable',.98,.95],['Budget-conscious',.87,.75],['Student',.91,.65],['Unpredictable',.76,.48],['High-maintenance',.94,.65],['Conspiracy enthusiast',.89,.56]];
const NAMES=['Alex Morgan','Chris Parker','Jordan Lee','Sam Patel','Taylor Chen','Riley Brown','Jamie Singh','Casey Martin','Morgan Clark','Avery Wilson','Charlie Nguyen','Robin Brooks','Christopher Hill','Drew Ahmed','Cameron Scott'];
const REPAIRS=[['Furnace failure',1800],['Air conditioner failure',1250],['Stove breaks',450],['Rat infestation',650],['Cockroaches',420],['Leaking pipes',720],['Alien intrusion complaint',90],['Ice storm damage',1100]];
const JOKES=['My landlord says the apartment has character. The character is mildew.','The Eglinton Crosstown is opening shortly. Please define shortly.','Pizza delivery arrived before my elevator. Again.','Gardiner traffic report: yes.','Just saw a condo listing describe a window as an upgrade.','My neighbour’s security camera is pointed at his tomato plants.'];
const round=n=>Math.round(n), clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function rng(s){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed/4294967296}
const pick=(s,a)=>a[Math.floor(rng(s)*a.length)];
function post(s,by,body,kind='news'){s.feed.unshift({id:++s.postId,by,body,kind,month:s.turn,liked:false});s.feed=s.feed.slice(0,100)}
function owned(s,id='player'){return s.properties.filter(p=>p.owner===id)}
function units(s,id='player'){return owned(s,id).reduce((n,p)=>n+p.units.length,0)}
function marketRent(s,p){return round(p.baseRent*s.rentIndex*(.76+p.quality*.08)*(p.units.length>1?.85:1)/25)*25}
function value(s,p){return round(p.baseValue*s.priceIndex*(.8+p.quality*.0667)*(1+(p.units.length-p.originalUnits)*.25)/1000)*1000}
function mortgagePayment(balance,rate,months=300){const r=rate/1200;return balance<=0?0:round(r?balance*r/(1-Math.pow(1+r,-Math.max(1,months))):balance/Math.max(1,months))}
function propertyCosts(s,p){return round(value(s,p)*(s.propertyTax+p.fee)/12)}
function nw(s,id='player'){let cash=id==='player'?s.cash:s.rivals.find(r=>r.id===id).cash;return cash+owned(s,id).reduce((n,p)=>n+value(s,p)-(p.loan?.balance||0),0)-(id==='player'?s.emergency?.balance||0:0)}
function score(s,id='player'){const ps=owned(s,id),u=units(s,id),d=new Set(ps.map(p=>p.district)).size,cf=id==='player'?(s.history.slice(-6).reduce((n,r)=>n+r.operating,0)/Math.max(1,s.history.slice(-6).length)):s.rivals.find(r=>r.id===id).cashflow;const milestones=(u>=1?100:0)+(u>=5?150:0)+(u>=15?200:0)+(u>=40?250:0)+(u>=100?300:0);return round(clamp(nw(s,id)/1e7,0,1)*4500+clamp(cf/50000,0,1)*3000+clamp(u/100,0,1)*1500+d/13*1000+milestones)}
function standings(s){return [{name:s.name,id:'player'},...s.rivals].map(r=>({id:r.id,name:r.name,score:score(s,r.id),net:nw(s,r.id),units:units(s,r.id)})).sort((a,b)=>b.score-a.score)}
const unit=()=>({tenant:null,ask:0,applications:[],arrears:0,lease:0,repair:null,evict:0,plan:false});
function applicants(s,p,u){const result=[],rent=u.ask||marketRent(s,p),ratio=rent/marketRent(s,p),n=clamp(Math.floor((1.15-ratio)*12+s.economy*4+rng(s)*4+1),0,5);for(let i=0;i<n;i++){const t=pick(s,TENANT_TYPES);result.push({name:pick(s,NAMES),type:t[0],reliability:t[1],responsibility:t[2],income:round(rent*(1.5+rng(s)*3)/100)*100})}u.applications=result;return result}
function newGame(name,difficulty='Medium',seed=Date.now()){
 const s={version:VERSION,name:name.trim().slice(0,45)||'My Properties',difficulty,seed:seed>>>0,turn:0,cash:DIFFICULTIES[difficulty],rate:4.75,rentIndex:1,priceIndex:1,economy:.75,propertyTax:.0075,transferFee:.025,snowService:false,rentCap:2.5,mayor:'Grant',mayorPolicies:[],election:null,unlocked:['Rexdale'],stage:1,firstOwned:null,properties:[],rivals:RIVALS.map((r,i)=>({id:'r'+i,name:r[0],person:r[1],quote:r[2],stance:r[3],relation:50,cash:0,cashflow:0})),managers:[],agent:0,feed:[],postId:0,history:[],oldDebts:[],emergency:null,end:null,sandbox:false,offers:[]};
 let index=0;DISTRICTS.forEach(([district,stage,count,mult],di)=>{for(let i=0;i<count;i++){
 let type=di===0&&i<6?['Condo','Condo','Detached house','Townhouse','Detached house','Condo'][i]:pick(s,['Condo','Condo','Condo','Townhouse','Townhouse','Detached house','Detached house','Detached house','Mansion','Low-rise apartment',...(di===8||di===9?['High-rise apartment']:[])]);
 let t=TYPES[type],q=di===0&&i<6?2+i%3:1+Math.floor(rng(s)*5),base=round(t.price*mult*(.8+rng(s)*.4)/1000)*1000;
 if(di===0&&i<6)base=[170000,185000,245000,235000,275000,165000][i]/(.8+q*.0667);
 let owner=di===0?(i<6?'listing':i<13?'r'+(i-6):'private'):(i<2?'listing':i===2?'private':'r'+Math.min(14,Math.floor(Math.pow(rng(s),1.25)*15)));
 let p={id:++index,district,type,baseValue:base,baseRent:di===0&&i<6?[1550,1675,2250,2050,2425,1525][i]/(.76+q*.08):round(t.rent*Math.sqrt(mult)),quality:q,fee:t.fee,originalUnits:t.units,units:Array.from({length:t.units},unit),owner,loan:null,ownedSince:null,baseAsk:1};
 if(owner.startsWith('r')){p.loan={balance:round(value(s,p)*.80),rate:4.75,months:300};p.units.forEach(u=>{u.ask=marketRent(s,p);u.tenant={name:pick(s,NAMES),type:'Reliable',reliability:.97,responsibility:.9,income:u.ask*3};});}s.properties.push(p);
 }});
 s.rivals.forEach(r=>r.cash=round(owned(s,r.id).reduce((n,p)=>n+value(s,p),0)*.015+30000));
 post(s,'@max_realty','Six listings in Rexdale. Remember, a down payment is not the same thing as an emergency fund.','market');
 post(s,'@CityHall','Welcome to Toronto. The fictional city’s rental cap starts at 2.5%.','policy');
 return s;
}
function purchaseQuote(s,p,down=20,offer=value(s,p),privateLoan=false){let dp=round(offer*down/100),rate=privateLoan?s.rate*2:s.rate;return {price:offer,down:dp,agent:round(offer*.03),transfer:round(offer*(s.transferFee??.025)),total:dp+round(offer*.03)+round(offer*(s.transferFee??.025)),balance:offer-dp,rate,payment:mortgagePayment(offer-dp,rate)}}
function buy(s,id,down=20,offer=null,privateLoan=false){const p=s.properties.find(p=>p.id===id);if(!p||p.owner==='player'||!s.unlocked.includes(p.district)||!Number.isFinite(down)||down<20||down>100)return 'Invalid purchase.';const price=offer??value(s,p),q=purchaseQuote(s,p,down,price,privateLoan);if(!Number.isFinite(price)||price<value(s,p)*.85||s.cash<q.total)return 'Offer invalid or insufficient closing cash.';if(p.owner==='private')return 'This property is not for sale.';if(p.owner.startsWith('r')){let rival=s.rivals.find(r=>r.id===p.owner);const threshold=value(s,p)*(1.03+(100-rival.relation)*.0015-(s.agent===0?.01:s.agent===2?.025:0));if(price<threshold)return rival.quote+' (Offer declined.)';rival.cash+=price*.97-(p.loan?.balance||0);rival.relation=clamp(rival.relation+4,0,100)}else if(price<value(s,p)*.95)return 'Seller declined. Try closer to asking price.';
 s.cash-=q.total;p.owner='player';p.ownedSince=s.turn;p.loan=q.balance?{balance:q.balance,rate:q.rate,months:300}:null;p.units.forEach(u=>{u.ask=u.ask||marketRent(s,p);if(!u.tenant)applicants(s,p,u)});if(s.firstOwned===null)s.firstOwned=s.turn;post(s,'@max_realty',s.name+' bought a '+p.type+' in '+p.district+'.','market');unlock(s);return null}
function sell(s,id){let p=owned(s).find(p=>p.id===id);if(!p)return 'Not yours.';const net=round(value(s,p)*.97)-(p.loan?.balance||0);if(s.cash+net<0)return 'Sale cannot cover the mortgage shortfall.';s.cash+=net;p.owner='listing';p.loan=null;p.units.forEach(u=>{u.arrears=0;u.repair=null;u.evict=0});return null}
function acceptTenant(s,id,i,a){let p=owned(s).find(p=>p.id===id),u=p?.units[i];if(!u||u.tenant||!u.applications[a])return 'Application unavailable.';u.tenant=u.applications[a];u.applications=[];u.lease=s.turn;u.arrears=0;return null}
function setRent(s,id,i,rent){let p=owned(s).find(p=>p.id===id),u=p?.units[i];rent=round(rent);if(!u||!Number.isFinite(rent)||rent<100||rent>marketRent(s,p)*3)return 'Choose a reasonable rent.';if(u.tenant&&(s.turn-u.lease<12||s.rentCap!==null&&rent>u.ask*(1+s.rentCap/100)+.01))return 'Annual increase restriction applies.';u.ask=rent;if(u.tenant)u.lease=s.turn;else applicants(s,p,u);return null}
function repair(s,id,i,method){let p=owned(s).find(p=>p.id===id),u=p?.units[i];if(!u?.repair)return 'No repair needed.';if(method==='ignore'){u.repair.ignored++;return null}let cost=round(u.repair.cost*({self:.4,cheap:.75,professional:1.15}[method]||1));if(s.cash<cost)return 'Not enough cash.';s.cash-=cost;const chance={self:.63,cheap:.82,professional:.99}[method]||.85;if(rng(s)<chance){post(s,'@MoogleReviews','Repair completed in '+p.district+'.','tenant');u.repair=null}else{u.repair.ignored++;post(s,'@tenant_'+id,'That repair lasted approximately five minutes.','tenant')}return null}
function eviction(s,id,i){let p=owned(s).find(p=>p.id===id),u=p?.units[i];if(!u?.tenant||u.evict||u.arrears<=0)return 'No eligible arrears case.';if(s.cash<500)return 'Need $500 for filing.';s.cash-=500;u.evict=1+Math.floor(rng(s)*3);if(rng(s)>u.tenant.responsibility+.15){const cost=500+round(rng(s)*4500);s.cash-=cost;u.evict+=2;post(s,'@RentalBoard','Tenant disputed the eviction. Legal costs: $'+cost.toLocaleString()+'.','policy')}return null}
function improve(s,id,convert=false){let p=owned(s).find(p=>p.id===id);if(!p)return 'Invalid property.';let t=TYPES[p.type],cost=convert?round(p.baseValue*(p.units.length===1?.2:.22)):round(value(s,p)*.035);if(convert&&p.units.length>=t.max||!convert&&p.quality>=5)return 'Already at maximum.';if(s.cash<cost)return 'Insufficient renovation funds.';s.cash-=cost;if(convert){let u=unit();p.units.push(u);u.ask=marketRent(s,p);applicants(s,p,u)}else p.quality++;return null}
function refinance(s,id,amount){let p=owned(s).find(p=>p.id===id);amount=round(amount);if(!p||!Number.isFinite(amount)||amount<=0)return 'Invalid amount.';let old=p.loan?.balance||0,max=round(value(s,p)*.8),fee=round(amount*.02);if(old+amount>max)return 'Ben Ledger: maximum 80% loan-to-value.';s.cash+=amount-fee;p.loan={balance:old+amount,rate:s.rate,months:300};return null}
function emergencyLoan(s,amount){amount=round(amount);if(!Number.isFinite(amount)||amount<1000||amount>50000||s.emergency)return 'One emergency loan, $1,000–$50,000.';s.cash+=amount;s.emergency={balance:amount,rate:s.rate*2,months:60};return null}
function unlock(s){if(s.stage===1&&(owned(s).length>=2||s.firstOwned!==null&&s.turn-s.firstOwned>=12)){s.stage=2;s.unlocked.push(...DISTRICTS.filter(d=>d[1]===2).map(d=>d[0]));post(s,'@max_realty','Five new districts unlocked!','market')}}
function nextUnlock(s){return [0,0,8,20,40][s.stage]||Infinity}
function fastFee(s){return round(Math.max(10000,nw(s))*([0,0,.6,.65,.7][s.stage]||0))}
function openDistricts(s,names,fast=false){const required=[0,0,3,2,2][s.stage];if(!required||names.length!==required||new Set(names).size!==required||names.some(n=>!DISTRICTS.some(d=>d[0]===n)||s.unlocked.includes(n)))return 'Choose the required number of locked districts.';if(units(s)<nextUnlock(s)){if(!fast||s.cash<fastFee(s))return 'Requirements not met.';s.cash-=fastFee(s)}s.unlocked.push(...names);s.stage++;return null}
function hireManager(s,i,limit=500){if(!MANAGERS[i]||s.managers.some(m=>m.i===i))return 'Manager unavailable.';s.managers.push({i,limit,assistants:0,auto:true});return null}
function electionStart(s){let term=Math.floor(s.turn/48);s.election={candidates:[term%2,2+term%2],votes:null};post(s,'@CityHall','Election season: POO vs PEE. Cast your vote on the Politics screen.','policy')}
function vote(s,i){if(!s.election?.candidates.includes(i))return 'No such candidate.';let candidates=s.election.candidates,counts=[0,0];counts[candidates.indexOf(i)]++;s.rivals.forEach(r=>{let side=r.stance===0?(rng(s)<.5?0:1):r.stance===1?1:0;counts[side]++;r.relation=clamp(r.relation+(candidates[side]===i?5:-5),0,100)});let winner=candidates[counts[0]===counts[1]?Math.floor(rng(s)*2):counts[0]>counts[1]?0:1],m=MAYORS[winner];s.mayor=m[0];s.mayorPolicies=[{i:winner,due:s.turn+1+Math.floor(rng(s)*35),implemented:false}];s.election=null;post(s,'@CityHall',m[0]+' ('+m[1]+') wins citywide election! '+counts.join('–')+' in the simulated vote.','policy');return null}
function repay(loan){if(!loan||loan.balance<=0)return 0;const interest=round(loan.balance*loan.rate/1200),pay=Math.min(loan.balance+interest,mortgagePayment(loan.balance,loan.rate,loan.months));loan.balance=Math.max(0,loan.balance+interest-pay);loan.months=Math.max(0,loan.months-1);return pay}
function advance(s){
 if(s.end&&!s.sandbox)return 'Campaign complete.';if(s.election)return 'Vote in the election before advancing.';s.turn++;
 let season=s.turn%12,weather=null;if((season===0||season===1||season===11)&&rng(s)<.16)weather='Ice storm';else if((season===6||season===7)&&rng(s)<.18)weather='Heat dome';if(weather)post(s,'@TorontoWeather',weather+' warning. Expect additional maintenance requests.','economy');let report={turn:s.turn,rent:0,mortgage:0,fees:0,managers:0,repairs:0,misc:0,operating:0,events:[]};
 if(s.turn%12===1){s.economy=clamp(s.economy+(rng(s)-.5)*.38,.25,1.25);s.rate=clamp(round((s.rate+(rng(s)-.5)*1.5)*100)/100,2.5,10);post(s,'@TorontoEconomy','New year: lending rate '+s.rate.toFixed(2)+'%; rental market '+(s.economy>.8?'hot':s.economy<.5?'weak':'steady')+'.','economy')}
 s.priceIndex*=1+(s.economy-.45)*.004+(rng(s)-.5)*.007;s.rentIndex*=1+.001+(s.economy-.5)*.002;
 for(let policy of s.mayorPolicies){if(!policy.implemented&&s.turn>=policy.due){policy.implemented=true;if(rng(s)<.75){const m=MAYORS[policy.i];s.rentCap=m[2]===Infinity?null:m[2];if(policy.i===0)s.transferFee=.02;if(policy.i===1)s.propertyTax=.0065;if(policy.i===2)owned(s).forEach(p=>p.units.forEach(u=>{if(u.tenant&&u.arrears>0&&rng(s)<u.tenant.responsibility){let paid=Math.min(1000,u.arrears);u.arrears-=paid;report.rent+=paid}}));if(policy.i===3)s.snowService=true;post(s,'@CityHall',m[0]+' implements campaign policy: '+m[3]+'.','policy')}else post(s,'@CityHall','Campaign promise quietly shelved. Apparently there were complications.','policy')}}
 if(s.snowService&&(season===0||season===1||season===11))report.misc+=owned(s).length*150;let capacity=s.managers.reduce((n,m)=>n+MANAGERS[m.i][2]+m.assistants*15,0),handled=0;report.managers=s.managers.reduce((n,m)=>n+MANAGERS[m.i][1]+m.assistants*1500,0);
 for(let p of owned(s)){report.mortgage+=repay(p.loan);report.fees+=propertyCosts(s,p);for(let u of p.units){
 let offset=handled++,manager=null;for(let m of s.managers){if(!m.auto)continue;let cap=MANAGERS[m.i][2]+m.assistants*15;if(offset<cap){manager=m;break}offset-=cap}
 if(u.tenant){
 let t=u.tenant,pay=rng(s)<t.reliability*s.economy/.85?u.ask:(rng(s)<.5?0:round(u.ask*.5));pay=Math.min(pay,u.ask);report.rent+=pay;u.arrears+=u.ask-pay;
 if(u.plan&&u.arrears>0&&rng(s)<t.responsibility){let extra=Math.min(u.arrears,round(u.ask*.2));u.arrears-=extra;report.rent+=extra}
 if(u.evict&&--u.evict===0){if(u.arrears&&rng(s)<.004)s.oldDebts.push({due:s.turn+84+Math.floor(rng(s)*36),amount:round(u.arrears*(1.1+rng(s)*.4)),name:t.name});u.tenant=null;u.arrears=0;u.plan=false;report.events.push(t.name+' evicted. Unpaid rent written off.');applicants(s,p,u);continue}
 if(!u.repair&&rng(s)<.025+(5-p.quality)*.012+(weather?.06:0)){let event=weather&&rng(s)<.5?(weather==='Ice storm'?['Furnace failure',1800]:['Air conditioner failure',1250]):pick(s,REPAIRS);u.repair={name:event[0],cost:round(event[1]*s.rentIndex),ignored:0};report.events.push(p.district+': '+event[0]);post(s,'@tenant_'+p.id,event[0]+' — can someone call me?','tenant')}
 if(u.repair){if(manager&&u.repair.cost<=manager.limit&&s.cash-report.repairs>=u.repair.cost){report.repairs+=u.repair.cost;u.repair=null}else{u.repair.ignored++;if(u.repair.ignored>3&&rng(s)<.15){u.tenant=null;u.arrears=0;u.repair=null;u.plan=false;u.evict=0;report.events.push('Tenant moved out after unresolved repairs.');applicants(s,p,u)}}}
 if(u.tenant&&!u.evict&&rng(s)<.012){u.tenant=null;u.arrears=0;u.plan=false;applicants(s,p,u);report.events.push('Tenant moved out of '+p.district+'.')}
 }else{applicants(s,p,u);if(manager&&u.applications.length){u.tenant=u.applications.sort((a,b)=>b.reliability-a.reliability)[0];u.applications=[];u.lease=s.turn}}
 }}
 for(let d of s.oldDebts.filter(d=>d.due===s.turn)){report.rent+=d.amount;report.events.push(d.name+' returned years later and repaid old rent, plus extra!')}
 report.mortgage+=repay(s.emergency);if(s.emergency?.balance===0)s.emergency=null;
 report.operating=report.rent-report.mortgage-report.fees-report.managers-report.repairs-report.misc;s.cash+=report.operating;report.cash=s.cash;s.history.push(report);
 for(let r of s.rivals){let flow=0;for(let p of owned(s,r.id)){flow+=p.units.length*marketRent(s,p)*clamp(s.economy,0.5,.90)-propertyCosts(s,p)-repay(p.loan)-p.units.length*125}r.cashflow=round(flow);r.cash+=round(flow)}
 if(s.turn>2&&rng(s)<.28){let r=pick(s,s.rivals),p=pick(s,s.properties.filter(p=>p.owner==='listing'));if(p&&r.cash>value(s,p)*.255&&owned(s).length){let q=purchaseQuote(s,p);r.cash-=q.total;p.owner=r.id;p.loan={balance:q.balance,rate:q.rate,months:300};post(s,'@'+r.person.replace(/\W/g,''),r.name+' picked up '+p.type+' in '+p.district+'.','market');}}
 if(rng(s)<[.22,.15,.33][s.agent]){let p=pick(s,s.properties.filter(p=>p.owner==='private'));if(p){p.owner='listing';post(s,'@max_realty','New listing: '+p.type+' in '+p.district+'.','market')}}
 if(rng(s)<.09&&owned(s).length&&!s.offers.length){let p=pick(s,owned(s)),r=pick(s,s.rivals),price=round(value(s,p)*(1.02+rng(s)*.15));if(r.cash>=price*.255)s.offers.push({id:p.id,rival:r.id,price,expires:s.turn+3})}
 s.offers=s.offers.filter(o=>o.expires>=s.turn&&owned(s).some(p=>p.id===o.id));if(s.turn%3===0)post(s,'@unit'+round(rng(s)*899+100),pick(s,JOKES),'social');if(s.turn%48===0)electionStart(s);unlock(s);
 let rank=standings(s),leader=rank[0];if(!s.sandbox){if(s.cash<-50000&&nw(s)<0)s.end={winner:null,reason:'Bankruptcy'};else if(leader.score>=8000)s.end={winner:leader.id,reason:'Empire Score target reached'};else if(s.turn>=LIMIT)s.end={winner:leader.id,reason:'40-year campaign complete'}}
 return null;
}
function acceptOffer(s,index){let o=s.offers[index],p=o&&owned(s).find(p=>p.id===o.id),r=o&&s.rivals.find(r=>r.id===o.rival);if(!p||!r||r.cash<o.price*.255)return 'Offer expired.';if(s.cash+o.price*.97-(p.loan?.balance||0)<0)return 'Mortgage shortfall.';s.cash+=round(o.price*.97)-(p.loan?.balance||0);r.cash-=round(o.price*.255);p.owner=r.id;p.loan={balance:round(o.price*.8),rate:s.rate,months:300};s.offers.splice(index,1);return null}
const API={VERSION,LIMIT,DIFFICULTIES,DISTRICTS,TYPES,RIVALS,MANAGERS,AGENTS,MAYORS,newGame,owned,units,marketRent,value,propertyCosts,nw,score,standings,purchaseQuote,mortgagePayment,buy,sell,acceptTenant,setRent,repair,eviction,improve,refinance,emergencyLoan,unlock,nextUnlock,fastFee,openDistricts,hireManager,vote,advance,acceptOffer,applicants,post};if(typeof module!=='undefined')module.exports=API;else root.RR=API;
})(typeof globalThis!=='undefined'?globalThis:this);
