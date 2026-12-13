'use strict';
// Small local parser for standard exported BibTeX: braced/quoted values,
// nested braces, numeric values, @string macros and concatenation (#).
function parseBibTeX(text) {
  let i=0; const entries=[], macros={jan:'January',feb:'February',mar:'March',apr:'April',may:'May',jun:'June',jul:'July',aug:'August',sep:'September',oct:'October',nov:'November',dec:'December'};
  function skip(){while(i<text.length){if(/\s/.test(text[i]))i++;else if(text[i]==='%'){while(i<text.length&&text[i]!=='\n')i++;}else break;}}
  function word(){skip();const m=/^[\w:./+\-]+/.exec(text.slice(i));if(!m)throw Error('Expected identifier at '+i);i+=m[0].length;return m[0];}
  function expect(c){skip();if(text[i++]!==c)throw Error('Expected '+c+' at '+(i-1));}
  function atom(){skip();const start=text[i];if(start!=='{'&&start!=='"'){const w=word();return macros[w.toLowerCase()]??w;}i++;let depth=0,out='';while(i<text.length){const c=text[i++];if(c==='\\'&&i<text.length){out+=c+text[i++];continue;}if(c==='}'&&depth===0&&start==='{')return out;if(c==='"'&&depth===0&&start==='"')return out;if(c==='{')depth++;if(c==='}')depth--;out+=c;}throw Error('Unclosed BibTeX value');}
  function value(){let v=atom();skip();while(text[i]==='#'){i++;v+=atom();skip();}return v;}
  while(i<text.length){skip();if(i>=text.length)break;if(text[i]!=='@'){i++;continue;}i++;const type=word().toLowerCase();skip();const open=text[i++],close=open==='{'?'}':')';if(open!=='{'&&open!=='(')throw Error('Expected entry delimiter');
    if(type==='comment'||type==='preamble'){let d=1;while(i<text.length&&d){const c=text[i++];if(c===open)d++;if(c===close)d--;}continue;}
    if(type==='string'){const k=word().toLowerCase();expect('=');macros[k]=value();skip();if(text[i]===',')i++;expect(close);continue;}
    const keyStart=i;while(i<text.length&&text[i]!==','&&text[i]!==close)i++;const key=text.slice(keyStart,i).trim();const fields={};if(text[i]===',')i++;
    while(i<text.length){skip();if(text[i]===close){i++;break;}if(text[i]===','){i++;continue;}const k=word().toLowerCase();expect('=');fields[k]=value();skip();if(text[i]===',')i++;else if(text[i]!==close)throw Error('Missing comma in '+key);}
    entries.push({type,key,...fields});
  }return entries;
}
function clean(s='') {
  const accents={'"':'\u0308',"'":'\u0301','`':'\u0300','^':'\u0302','~':'\u0303','=':'\u0304','c':'\u0327','v':'\u030c','u':'\u0306','H':'\u030b','.' :'\u0307'};
  return s.replace(/\\(["'`^~=cvuH.])\s*\{?([a-zA-Z])\}?/g,(m,a,b)=>(b+accents[a]).normalize('NFC')).replace(/\\(LaTeX|TeX)\b/g,'$1').replace(/\\([&%_$#])/g,'$1').replace(/[{}]/g,'').replace(/~/g,' ').replace(/\s+/g,' ').trim();
}
function authorName(s){if(clean(s)==='others')return 'et al.';const p=clean(s).split(',').map(x=>x.trim());return p.length===2?p[1]+' '+p[0]:p.length===3?p[2]+' '+p[0]+', '+p[1]:p.join(', ');}
function category(type){return ['article'].includes(type)?'Journal':['inproceedings','conference','proceedings'].includes(type)?'Conference':['phdthesis','mastersthesis','thesis'].includes(type)?'Thesis':'Other';}
function element(tag,cls,text){const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el;}
async function init(){const result=document.getElementById('publication-results'),select=document.getElementById('publication-type'),count=document.getElementById('publication-count');try{
 const seen=new Set();const papers=parseBibTeX(bibtexData).filter(p=>{if(seen.has(p.key))return false;seen.add(p.key);return true;}).sort((a,b)=>(Number(b.year)||0)-(Number(a.year)||0));
 if(papers.some(p=>category(p.type)==='Other'))select.add(new Option('Other publications','Other'));
 function render(){result.replaceChildren();let n=0;const groups=new Map();for(const p of papers){if(select.value!=='all'&&category(p.type)!==select.value)continue;const year=clean(p.year)||'Undated';if(!groups.has(year)){const g=element('div','year-group');g.append(element('h2','year-heading',year));groups.set(year,g);result.append(g);}const card=element('article','paper-card');card.append(element('h3','',clean(p.title)||'Untitled'));const authors=element('p','authors');(p.author||'').split(/\s+and\s+/i).filter(Boolean).map(authorName).forEach((name,i)=>{if(i)authors.append(document.createTextNode(', '));authors.append(/^vikas\s+chauhan$/i.test(name)?element('span','me',name):document.createTextNode(name));});card.append(authors,element('p','paper-venue',clean(p.journal||p.booktitle||p.school||p.institution||'')),element('p','paper-details',[['Year',year],['Volume',p.volume],['Issue',p.number],['Pages / article number',p.pages],['Publisher',p.publisher],['Organization',p.organization],['DOI',p.doi]].filter(([label,value])=>value).map(([label,value])=>label+': '+clean(value).replace(/--/g,'–')).join(' · ')));groups.get(year).append(card);n++;}count.textContent=n+' publication'+(n===1?'':'s');if(!n)result.textContent='No publications in this category.';}
 select.addEventListener('change',render);render();
 }catch(e){result.textContent='Unable to load publications. Check js/publications-data.js for valid BibTeX entries.';console.error(e);}}
if(typeof document!=='undefined')init();
