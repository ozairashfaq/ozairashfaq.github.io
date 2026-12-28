// Joins the family trees to the encyclopedia: ?person=id opens that person, and the person's panel and the house's text link back.
(()=>{const enc='../encyclopedia/index.html#',$=i=>document.getElementById(i),link=(h,t)=>{const a=document.createElement('a');a.href=enc+h;a.textContent=t;return a};let houses=null;
const want=new URLSearchParams(location.search).get('person'),panel=$('info');let asked=want;
const look=()=>{if(asked){const e=document.querySelector(`main .p[data-id="${CSS.escape(asked)}"]`);if(e){asked=null;setTimeout(()=>{e.click();e.closest('.stage')&&e.scrollIntoView({block:'center',inline:'center'})},60)}}
  const on=document.querySelector('.p.on[data-id]');if(!panel.hidden&&on&&!panel.querySelector('.enc')){const p=document.createElement('p');p.className='enc';p.append(link('person/'+on.dataset.id,'Read more in the encyclopedia'));panel.append(p)}
  const facts=$('facts'),k=$('pick').value;if(houses&&k&&facts.firstChild&&facts.dataset.enc!==k+facts.childNodes.length){facts.querySelector('.enc')?.remove();const h=houses[k];if(h){const a=link('house/'+h,'This house in the encyclopedia');a.className='enc';facts.append(' ',a)}facts.dataset.enc=k+facts.childNodes.length}};
new MutationObserver(look).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','hidden']});
fetch('../encyclopedia/data.json').then(r=>r.json()).then(d=>{houses={};for(const h of d.houses)if(h.tree&&!houses[h.tree])houses[h.tree]=h.k;look()}).catch(()=>{});look()})();
