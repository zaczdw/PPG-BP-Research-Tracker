'use strict';
const byId=id=>document.getElementById(id);
const types={continuous:'连续无创',intermittent:'间歇袖带'};
const modes={open:'公开入口',gated:'需申请或订阅',archive:'获取条件待核'};
const fields=[['name','数据集'],['version','版本'],['people','受试者'],['site','PPG 部位'],['signals','信号'],['reference','血压参考'],['protocol','采集场景'],['access','获取方式'],['use','用途与限制'],['url','获取入口'],['source','研究来源'],['added','收录日期']];
const el=(name,text,cls)=>{const n=document.createElement(name);if(text)n.textContent=text;if(cls)n.className=cls;return n};
function link(label,href){try{const u=new URL(href);if(u.protocol==='https:'){const a=el('a',label);a.href=u.href;return a}}catch{}return el('span','来源链接不可用','muted')}
function mode(r){return /申请|DUA|协议|订阅/.test(r.access)?'gated':/待核|以.*为准/.test(r.access)?'archive':/公开/.test(r.access)?'open':'archive'}
function visible(rows,query,type,access=''){const words=query.trim().toLowerCase().split(/\s+/).filter(Boolean);return rows.filter(r=>(!type||r.type===type)&&(!access||mode(r)===access)&&words.every(w=>fields.map(([k])=>r[k]??'').join(' ').toLowerCase().includes(w)))}
function csv(rows){const q=v=>{let s=String(v??'');if(/^[=+@\-\t\r]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'};return '\uFEFF'+[fields.map(x=>x[1]),...rows.map(r=>fields.map(([k])=>r[k]))].map(row=>row.map(q).join(',')).join('\r\n')}
const headings=['数据集','采集部位与信号','受试者','血压参考','获取方式'];
function table(rows){const t=el('table'),caption=el('caption','无创血压数据集比较','sr'),thead=el('thead'),header=el('tr'),body=el('tbody');for(const h of headings){const c=el('th',h);c.scope='col';header.append(c)}thead.append(header);
 for(const r of rows){const tr=el('tr'),cells=headings.map(h=>{const td=el('td');td.dataset.label=h;const inner=el('div');td.append(inner);tr.append(td);return inner});
 const details=el('details');details.append(el('summary','采集细节'),el('p',r.protocol),el('p',r.use),link('研究来源',r.source));
 cells[0].append(el('strong',r.name,'name'),el('span',r.version,'secondary'),details);
 cells[1].append(el('strong',r.site),el('span',r.signals,'secondary'));cells[2].append(el('span',r.people));
 cells[3].append(el('span',types[r.type]??r.type,'tag '+(r.type==='continuous'?'continuous':'')),el('span',r.reference,'secondary'));
 cells[4].append(el('span',modes[mode(r)],'tag '+mode(r)),el('span',r.access,'secondary'),link('获取入口',r.url));body.append(tr)}
 t.append(caption,thead,body);return t
}
async function boot(){
 const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),12000);let resp,d;try{resp=await fetch('./catalog.json',{cache:'no-cache',signal:controller.signal});if(!resp.ok)throw Error('catalog');d=await resp.json()}finally{clearTimeout(timeout)}const rows=d.datasets,logs=[...d.checks].sort((a,b)=>b.date.localeCompare(a.date));const q=byId('query'), t=byId('type'), ac=byId('access'), b=byId('export'), c=byId('clear');let shown=[];
 byId('total').textContent=rows.length+' 套';byId('continuous').textContent=rows.filter(r=>r.type==='continuous').length+' 套';byId('open').textContent=rows.filter(r=>mode(r)==='open').length+' 套';byId('checked').textContent=logs[0]?.date??'暂无';
 function render(){shown=visible(rows,q.value,t.value,ac.value);byId('rows').replaceChildren(shown.length?table(shown):el('p','没有符合条件的数据集。试试清空筛选。','empty'));byId('status').textContent='显示 '+shown.length+' / '+rows.length+' 套';b.disabled=!shown.length;c.disabled=!(q.value||t.value||ac.value)}
 q.addEventListener('input',render);t.addEventListener('change',render);ac.addEventListener('change',render);c.addEventListener('click',()=>{q.value=t.value=ac.value='';render();q.focus()});
 b.addEventListener('click',()=>{const u=URL.createObjectURL(new Blob([csv(shown)],{type:'text/csv;charset=utf-8'}));const a=el('a');a.href=u;a.download='non-invasive-bp-datasets.csv';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)});
 for(const l of logs){const log=el('div','','log');const names=ids=>ids.map(id=>rows.find(r=>r.id===id)?.name??id).join('、');log.append(el('strong',l.date+' · '+(l.kind==='initial'?'初始目录':l.kind==='partial'?'部分来源未核查':'检索完成')),el('p','新增 '+l.added.length+' 套 / 更新 '+l.updated.length+' 套'),...(l.added.length?[el('p','收录：'+names(l.added))]:[]),...(l.updated.length?[el('p','更新：'+names(l.updated))]:[]),el('p',l.note),el('p','核查范围：'+l.sources,'muted'));byId('logs').append(log)}
 render();
}
if(typeof module!=='undefined')module.exports={visible,csv,mode,table};
if(typeof document!=='undefined')boot().catch(()=>{byId('status').textContent='目录暂时加载失败。可以刷新重试，或点下方链接查看原始目录。'});
