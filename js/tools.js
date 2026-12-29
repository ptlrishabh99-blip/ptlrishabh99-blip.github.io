/* AI tools: move over a name and a small animated demo of that tool runs beside it.
   Each tool is a flow (what happens) plus a little screen (what you would see). */
{
const $=id=>document.getElementById(id),sec=$('tools');
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,mouse=matchMedia('(hover:hover) and (pointer:fine)').matches;
/* s: at which step a piece appears. The person always approves before anything goes out. */
const mail=(s,who,text,tag,c)=>`<div class="ln" data-s="${s}"><b>${who}</b><span>${text}</span><i class="tag ${c}" data-s="${s+1}">${tag}</i></div>`;
const say=(s,side,text)=>`<div class="say-${side}" data-s="${s}">${text}</div>`;
const tick=(s,text,note='')=>`<div class="ln tick" data-s="${s}"><span>${text}</span><em>${note}</em></div>`;
const week=(busy,s)=>`<div class="week">${['Mon','Tue','Wed','Thu','Fri'].map((d,i)=>`<div><small>${d}</small>${[0,1,2].map(r=>`<u class="${busy.includes(i*4+r)?'on':''}" ${busy.includes(i*4+r)?`data-s="${s+(busy.indexOf(i*4+r)%3)}"`:''}></u>`).join('')}</div>`).join('')}</div>`;
const bars=(v,s)=>`<div class="bars">${v.map((h,i)=>`<u style="--h:${h}%;--i:${i}" data-s="${s}"></u>`).join('')}</div>`;
const board=(cols)=>`<div class="cols">${cols.map(([n,c])=>`<div><small>${n}</small>${c.map(([s,t])=>`<p data-s="${s}">${t}</p>`).join('')}</div>`).join('')}</div>`;
const DEMO={
 email:{flow:['Email arrives','AI reads it','Sorts and labels','Drafts a reply','You approve'],ui:mail(0,'Asha','Can we move Thursday to 3 pm?','Scheduling','c')+mail(1,'Northwind','Invoice 1042 attached','Finance','y')+mail(2,'Karan','Need a quote for 40 seats','Sales lead','m')+say(3,'ai','Hi Karan, thanks for reaching out. Here is a quote for 40 seats, and two times to talk this week.')},
 booking:{flow:['Client picks a time','Calendar updates','Confirmation sent','Day-before reminder','Follow-up after'],ui:week([1,6,9,14,16],0)+tick(2,'Confirmed: Wednesday, 11:00','Sent')+tick(3,'Reminder: see you tomorrow at 11:00','Sent')+tick(4,'How did it go? Book your next visit','Scheduled')},
 leads:{flow:['Describe your buyer','AI finds matches','Researches each one','Writes the message','You review'],ui:tick(1,'Harbour Dental, 12 staff','Good fit')+tick(1,'Lumen Clinics, 30 staff','Good fit')+tick(2,'Opened a second branch in October','Research')+say(3,'ai','Congratulations on the new branch. When a clinic grows, missed bookings usually grow too. May I show you a fix?')},
 follow:{flow:['New lead','Scored','First reply','Waits 3 days','Follows up'],ui:board([['New',[[0,'Meera, 25 seats'],[0,'Orbit Labs']]],['Contacted',[[2,'Meera, replied'],[3,'Orbit Labs']]],['Meeting',[[4,'Meera, Friday 2 pm']]]])},
 chat:{flow:['Customer asks','Searches your files','Answers with source','Unsure? Asks you','Logged'],ui:say(0,'me','Can I return a sale item?')+say(2,'ai','Yes, within 14 days with the receipt. Sale items are refunded as store credit. <i class="tag c">Returns policy, page 2</i>')+say(3,'me','It arrived broken.')+say(4,'ai','I am sorry about that. I am passing you to a person now.')},
 reports:{flow:['Monday, 8:00','Pulls the numbers','Spots what changed','Writes the summary','In your inbox'],ui:bars([38,46,42,58,55,71,82],1)+tick(2,'Returning customers','Up most')+say(3,'ai','Revenue rose for the third week. Returning customers did most of it. One thing to watch: slower replies on Fridays.')},
 market:{flow:['Watches competitors','Notices a change','Compares with you','Explains it','Suggests a move'],ui:tick(1,'Competitor A cut its entry price','New')+tick(1,'Competitor B launched a free trial','New')+tick(2,'Your plan still includes more support','Compared')+say(4,'ai','You do not need to match the price. Lead with onboarding, which neither of them offers.')},
 content:{flow:['One topic','Month planned','Posts drafted','Graphics matched','You approve'],ui:week([0,2,5,8,11,13,17,18],1)+tick(3,'Blog, newsletter and six posts','Drafted')+tick(4,'Ready to schedule','Approve')},
 invoice:{flow:['Messy files in','AI reads each one','Fixes the format','Flags doubts','Clean sheet out'],ui:tick(0,'scan_0231.pdf','Reading')+tick(1,'Bright Supplies, 14 Oct','Matched')+tick(2,'14/10/26 changed to 2026-10-14','Fixed')+tick(3,'Total does not add up on invoice 7','Needs you')+tick(4,'41 rows ready to export','Clean')},
 workflow:{flow:['Form filled in','Record created','Team told','Task assigned','Client updated'],ui:tick(0,'New enquiry form','Trigger')+tick(1,'Added to the customer list','Done')+tick(2,'Message to the sales channel','Done')+tick(3,'Task for Dev, due tomorrow','Done')+tick(4,'Client gets a status update','Done')},
 stock:{flow:['Item sold','Stock updates','Running low','Order drafted','You approve'],ui:tick(0,'Oak desk','12 left')+tick(1,'Linen lamp','3 left')+tick(2,'Linen lamp is below its limit of 5','Low')+say(3,'ai','Draft order: 20 linen lamps from your usual supplier. Send it?')},
 custom:{flow:['Your constraint','Rules written down','AI tries options','Best plan','You adjust'],ui:board([['Anu',[[1,'Site visit, 9:00'],[3,'Report, 14:00']]],['Dev',[[1,'Install, 10:00'],[3,'Training, 15:00']]],['Sara',[[2,'Calls, 11:00']]]])+tick(4,'Every rule met, nobody double-booked','Solved')},
 hiring:{flow:['Applied','Screened','Interview','Offer','Hired'],ui:board([['Applied',[[0,'Candidate A'],[0,'Candidate B'],[0,'Candidate C']]],['Interview',[[2,'Candidate A'],[2,'Candidate C']]],['Offer',[[4,'Candidate C']]]])},
 delivery:{flow:['Kick-off','Plan','Build','Check','Delivered'],ui:tick(0,'Brief agreed','Done')+tick(1,'Milestones shared with the client','Done')+tick(2,'Build at stage 3 of 4','On track')+tick(3,'Quality check','Done')+tick(4,'Handover sent','Delivered')},
 payment:{flow:['Work done','Invoice sent','Due date near','Polite nudge','Paid'],ui:tick(1,'Invoice 1042','Sent')+tick(2,'Due in 3 days','Waiting')+say(3,'ai','A quick reminder that invoice 1042 is due on Friday. Here is the payment link again.')+tick(4,'Payment received','Paid')}
};
const rows=[...sec.querySelectorAll('.row')],flow=$('tflow'),ui=$('tui'),stage=$('tstage');
let cur=null,step=-1,timer=0,seen=false;
function paint(n){step=n;
  flow.querySelectorAll('li').forEach((l,i)=>{l.classList.toggle('done',i<=n);l.classList.toggle('now',i===n)});
  flow.style.setProperty('--p',Math.max(0,n)/4);
  ui.querySelectorAll('[data-s]').forEach(e=>e.classList.toggle('in',+e.dataset.s<=n))}
/* speed ramp: the first steps run quickly, the result gets time to be read */
const WAIT=[650,800,1050,1500,2600];
function tickOn(){clearTimeout(timer);if(!seen||calm)return;timer=setTimeout(()=>{if(step>=4){ui.classList.add('out');timer=setTimeout(()=>{paint(-1);ui.classList.remove('out');timer=setTimeout(()=>{paint(0);tickOn()},200)},350)}else{paint(step+1);tickOn()}},WAIT[Math.max(0,step)])}
function show(r){if(r===cur)return;if(cur)cur.classList.remove('on');cur=r;r.classList.add('on');
  const d=DEMO[r.dataset.demo];$('tname').textContent=r.querySelector('b').textContent;$('tblurb').textContent=r.dataset.about;
  const a=$('topen');a.href=r.getAttribute('href');a.textContent=r.dataset.cta||'Open demo';
  flow.innerHTML=d.flow.map(t=>`<li>${t}</li>`).join('');ui.innerHTML=d.ui;ui.classList.remove('out');
  ui.querySelectorAll('*');paint(-1);void ui.offsetWidth;if(calm)paint(4);else requestAnimationFrame(()=>{paint(0);tickOn()})}
rows.forEach(r=>{r.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')show(r)});r.addEventListener('focus',()=>show(r))});
show(rows[0]);
new IntersectionObserver(([e])=>{seen=e.isIntersecting;seen?tickOn():clearTimeout(timer)}).observe(stage);
if(!mouse){$('thint').textContent='Scroll the names to watch each one run. Tap to open the demo.';let q=0;
  addEventListener('scroll',()=>{if(q)return;q=requestAnimationFrame(()=>{q=0;const s=sec.getBoundingClientRect();if(s.bottom<0||s.top>innerHeight)return;
    const line=stage.parentElement.getBoundingClientRect().bottom+70;let best=rows[0],d=1e9;for(const r of rows){const b=r.getBoundingClientRect(),x=Math.abs(b.top+b.height/2-line);if(x<d){d=x;best=r}}show(best)})},{passive:true})}
else if(!calm)sec.addEventListener('pointermove',e=>{const r=sec.getBoundingClientRect();stage.style.setProperty('--rx',(((e.clientX-r.left)/r.width-.5)*-11).toFixed(1));stage.style.setProperty('--ry',((e.clientY/innerHeight-.5)*9).toFixed(1))});
}
