import {lookupPlace} from './lookup/index.mjs';
const el = selector => document.querySelector(selector);
const select = el('#state');
const codes = 'AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA PR RI SC SD TN TX UT VT VA WA WV WI WY'.split(' ').sort();
for (const code of codes) select.add(new Option(code,code));
select.value = 'ME';
function render() {
  const panel=el('#answer'), table=el('tbody'), details=el('details');
  const heading=document.createElement('h2'), copy=document.createElement('p');
  panel.replaceChildren(heading,copy);
  details.hidden=true;
  details.open=false;
  table.replaceChildren();
  const state=select.value;
  let result;
  try { result=lookupPlace(el('#place').value,state||null); }
  catch { heading.textContent='Enter a single place name.'; copy.textContent='Leave out links, addresses and client information.';return; }
  if(!result.matched) {
    heading.textContent='No matching Census place found.';
    copy.textContent='Check the spelling or use the official name. A missing name does not rule out a local business.';
    return;
  }
  const rows=result.matches.filter(row=>row.state===state);
  const count=result.states.length;
  heading.textContent=state?(rows.length?('Found in '+state):('No matching entry in '+state)):
    (count>1?'Which state did the answer mean?':'One matching jurisdiction');
  const label=rows.length===1?rows[0].name+' · '+state+' · ID '+rows[0].geoid+'. ':
    rows.length>1?rows.length+' matching places in '+state+'. Confirm which one applies. ':'';
  copy.textContent=label+(count>1?'This name appears in '+count+' jurisdictions. Check the branch before using its link.':'The only matching jurisdiction is '+result.states[0]+'.');
  const ordered=[...rows,...result.matches.filter(row=>row.state!==state)];
  for(const row of ordered){
    const tr=table.insertRow();
    if(row.state===state) tr.className='match';
    for (const value of [row.name,row.state,row.geoid]) tr.insertCell().textContent=value;
  }
  el('#summary').textContent='View '+result.total+' matching '+(result.total===1?'record':'records');
  details.hidden=false;
}
el('#form').addEventListener('submit',e=>{e.preventDefault();render()});
for(const field of [select,el('#place')]) field.addEventListener('input',()=>{
  el('#answer').replaceChildren();el('details').hidden=true;
});
el('#run').disabled=false;
render();
