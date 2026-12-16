'use strict';
const byId=id=>document.getElementById(id);
const types={continuous:'连续无创',intermittent:'间歇袖带'};
const fields=[['name','数据集'],['version','版本'],['people','受试者'],['site','PPG 部位'],['signals','信号'],['reference','血压参考'],['protocol','采集场景'],['access','获取方式'],['use','用途与限制'],['url','获取入口'],['source','研究来源'],['added','收录日期']];
const el=(name,text,cls)=>{const n=document.createElement(name);if(text)n.textContent=text;if(cls)n.className=cls;return n};
function link(label,href){try{const u=new URL(href);if(u.protocol==='https:'){const a=el('a',label);a.href=u.href;return a}}catch{}return el('span','来源链接不可用','muted')}
function visible(rows,query,type){const words=query.trim().toLowerCase().split(/\s+/).filter(Boolean);return rows.filter(r=>(!type||r.type===type)&&words.every(w=>fields.map(([k])=>r[k]??'').join(' ').toLowerCase().includes(w)))}
function csv(rows){const q=v=>{let s=String(v??'');if(/^[=+@\-\t\r]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'};return '\uFEFF'+[fields.map(x=>x[1]),...rows.map(r=>fields.map(([k])=>r[k]))].map(row=>row.map(q).join(',')).join('\r\n')}
function card(r){const root=el('article'),tags=el('div','','tags'),dl=el('dl'),links=el('div','','links');tags.append(el('span',types[r.type]??r.type,'tag '+(r.type==='continuous'?'continuous':'')),el('span',r.access,'tag'));for(const [k,l] of fields.slice(1,9))if(k!=='access')dl.append(el('dt',l),el('dd',r[k]??'未核实'));links.append(link('获取数据',r.url),link('研究来源',r.source));root.append(tags,el('h3',r.name),dl,links);return root}
async function boot(){
 const resp=await fetch('./catalog.json',{cache:'no-cache'});if(!resp.ok)throw Error('catalog');const d=await resp.json();const rows=d.datasets,logs=[...d.checks].sort((a,b)=>b.date.localeCompare(a.date));const q=byId('query'), t=byId('type'), b=byId('export');let shown=[];
 byId('total').textContent=rows.length+' 套';byId('continuous').textContent=rows.filter(r=>r.type==='continuous').length+' 套';byId('checked').textContent=logs[0]?.date??'暂无';
 function render(){shown=visible(rows,q.value,t.value);byId('rows').replaceChildren(...(shown.length?shown.map(card):[el('p','没有符合条件的数据集。试试清空筛选。','empty')]));byId('status').textContent='显示 '+shown.length+' / '+rows.length+' 套';b.disabled=!shown.length}
 q.addEventListener('input',render);t.addEventListener('change',render);
 b.addEventListener('click',()=>{const u=URL.createObjectURL(new Blob([csv(shown)],{type:'text/csv;charset=utf-8'}));const a=el('a');a.href=u;a.download='non-invasive-bp-datasets.csv';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)});
 for(const l of logs){const log=el('div','','log');const names=ids=>ids.map(id=>rows.find(r=>r.id===id)?.name??id).join('、');log.append(el('strong',l.date+' · '+(l.kind==='initial'?'初始目录':l.kind==='partial'?'部分来源未核查':'检索完成')),el('p','新增 '+l.added.length+' 套 / 更新 '+l.updated.length+' 套'),...(l.added.length?[el('p','收录：'+names(l.added))]:[]),...(l.updated.length?[el('p','更新：'+names(l.updated))]:[]),el('p',l.note),el('p','核查范围：'+l.sources,'muted'));byId('logs').append(log)}
 render();
}
if(typeof module!=='undefined')module.exports={visible,csv};
if(typeof document!=='undefined')boot().catch(()=>{byId('status').textContent='目录暂时加载失败，请刷新重试。'});
