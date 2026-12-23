// Anonymous usage counts: which topics people start, where they stop, and whether they reach the result.
// No cookies and nothing kept on the device; the random id below is gone when the page is closed.
// Chosen answers, typed numbers and results are never sent.
// The country is a guess from the browser's time zone (zones.js). Only the country code is sent, not the zone;
// if the zone does not point to one country, no country is sent.
// Nothing is sent unless both keys are filled in and the page is opened from HOST over https,
// so copies opened from a folder and previews do not count.
{
const MEASUREMENT_ID='G-SQ75S8N94M';
const API_SECRET='akyQS2GsQ82BSw2DiSX2tg';
const HOST='redstaffcorp.github.io';

const on=!!(MEASUREMENT_ID&&API_SECRET)&&location.protocol==='https:'&&location.hostname===HOST;
const rnd=()=>crypto.getRandomValues(new Uint32Array(1))[0];
const client=on?rnd()+'.'+rnd():'',session=String(Math.floor(Date.now()/1000));

function country(){
 try{
  const zone=Intl.DateTimeFormat().resolvedOptions().timeZone;
  return zone&&window.ZONES?.trim().split('\n').find(l=>l.split(' ').indexOf(zone)>0)?.slice(0,2);
 }catch(e){}
}
const land=on&&country(),place=land?{user_location:{country_id:land}}:{};

function send(name,params){
 if(!on)return;
 try{
  const url='https://www.google-analytics.com/mp/collect?measurement_id='+MEASUREMENT_ID+'&api_secret='+API_SECRET;
  const body=JSON.stringify({client_id:client,non_personalized_ads:true,...place,events:[{name,params:{...params,session_id:session,engagement_time_msec:1}}]});
  if(!navigator.sendBeacon?.(url,body))fetch(url,{method:'POST',mode:'no-cors',keepalive:true,body}).catch(()=>{});
 }catch(e){}
}

// One run is one pass through a topic. Each question counts once per run, however often someone goes back,
// and a run ends once; changing an answer from the result page is not a new run.
let run=null;
const base=lang=>({topic:run.topic,lang,resumed:run.resumed});
window.stats={
 restart(){run=null},
 view(topic,question,step,lang,resumed){
  if(run?.topic!==topic){run={topic,resumed:resumed?1:0,seen:new Set(),done:new Set(),ended:false};send('topic_start',base(lang))}
  if(run.ended||run.seen.has(question))return;
  run.seen.add(question);send('question_view',{...base(lang),question:topic+'.'+question,step})},
 done(topic,question,step,lang){
  if(run?.topic!==topic||run.ended||run.done.has(question))return;
  run.done.add(question);send('question_done',{...base(lang),question:topic+'.'+question,step})},
 end(topic,lang){
  if(run?.topic!==topic||run.ended||!run.done.size)return;
  run.ended=true;send('topic_end',base(lang))}
};
}
