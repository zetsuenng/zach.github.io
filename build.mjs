// Turns content/ and uploads/ into the finished website in _site/.
import fs from 'node:fs/promises';
import path from 'node:path';
import * as yaml from 'js-yaml';
import {marked} from 'marked';
import sharp from 'sharp';

const OUT='_site',BASE=(process.env.SITE_URL||'').replace(/\/+$/,'');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const warn=m=>console.log('::warning::'+m);
const load=t=>yaml.load(t,{schema:yaml.JSON_SCHEMA})||{};
const md=t=>marked.parse(String(t||''),{breaks:true,gfm:true});
const read=f=>fs.readFile(f,'utf8');
const when=d=>{const m=/^(\d{4})-(\d\d)-(\d\d)/.exec(d||'');return m?new Date(Date.UTC(+m[1],m[2]-1,+m[3])).toLocaleDateString('en-US',{timeZone:'UTC',year:'numeric',month:'long',day:'numeric'}):''};
const slugify=s=>s.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'project';

await fs.rm(OUT,{recursive:true,force:true});await fs.mkdir(OUT+'/photos',{recursive:true});
const site=load(await read('content/site.yml'));
const name=site.name||'Woodworking projects',intro=site.intro||'';
const [hero,joint]=(await read('art.html')).split('<!--split-->');

// Photos: turned upright, resized, and stripped of camera and location data.
const done=new Map();
function photo(p){
  if(!done.has(p))done.set(p,(async()=>{
    const src=path.normalize(decodeURI(String(p)).replace(/^\/+/,''));
    if(!src.startsWith('uploads'+path.sep)){warn('Skipped photo outside uploads: '+p);return null}
    const id=slugify(path.basename(src,path.extname(src)))+'-'+done.size;
    try{const img=sharp(src).rotate().flatten({background:'#fff'});
      const big=await img.clone().resize(1800,1800,{fit:'inside',withoutEnlargement:true}).jpeg({quality:84}).toFile(`${OUT}/photos/${id}.jpg`);
      await img.clone().resize(800,800,{fit:'inside',withoutEnlargement:true}).jpeg({quality:80}).toFile(`${OUT}/photos/${id}-small.jpg`);
      return{big:`photos/${id}.jpg`,small:`photos/${id}-small.jpg`,w:big.width,h:big.height};
    }catch(e){warn(`Photo ${p} could not be used: ${e.message}`);return null}
  })());
  return done.get(p);
}

const projects=[],slugs=new Set();
for(const f of(await fs.readdir('content/projects').catch(()=>[])).filter(f=>f.endsWith('.md')).sort()){
  try{
    const m=/^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n([\s\S]*))?$/.exec((await read('content/projects/'+f)).replace(/^\uFEFF/,''));
    if(!m)throw new Error('missing its details block');
    const p=load(m[1]);if(p.published===false||p.published==='false')continue;
    if(!p.title)throw new Error('has no name');
    let slug=slugify(f.slice(0,-3));while(slugs.has(slug))slug+='-2';slugs.add(slug);
    const photos=(await Promise.all([].concat(p.photos||[]).map(photo))).filter(Boolean);
    projects.push({...p,date:String(p.date||''),slug,photos,body:m[2]||''});
  }catch(e){warn(`Project ${f} was skipped: ${e.message}`)}
}
projects.sort((a,b)=>b.date.localeCompare(a.date)||String(a.title).localeCompare(String(b.title)));

function page({up,title,desc,url,image,body,home}){
  const nav=`<nav class="wrap" aria-label="Main"><a href="${up}">${esc(name)}</a><a href="${up}#projects">Projects</a>${site.about?`<a href="${up}#about">About</a>`:''}</nav>`;
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:type" content="${home?'website':'article'}">
${BASE?`<link rel="canonical" href="${esc(BASE+url)}"><meta property="og:url" content="${esc(BASE+url)}">`:''}${BASE&&image?`<meta property="og:image" content="${esc(BASE+'/'+image)}"><meta name="twitter:card" content="summary_large_image">`:''}
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' fill='%23efc27e'/%3E%3Cpath d='M9 0h14l5 32H4z' fill='%234a2c1a'/%3E%3C/svg%3E">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Work+Sans:wght@400;500;600&family=Zilla+Slab:wght@600;700&display=swap"><link rel="stylesheet" href="${up}style.css"></head><body>
<header id="top">${nav}${home?`<div class="wrap" id="hero"><div><h1>${esc(name)}</h1><p class="pre">${esc(intro)}</p></div>${hero}</div><div id="bench"></div>`:''}</header>${home?joint:''}
<main class="wrap">${body}</main>
${home&&site.about?`<section id="about"><div class="wrap"><h2>About the workshop</h2><div class="story">${md(site.about)}</div></div></section>`:''}
<footer${home&&site.about?'':' style="padding-top:28px"'}><div class="wrap"><a href="${up}">${esc(name)}</a><a href="${up}#projects">All projects</a></div></footer>
<script src="${up}site.js" defer></script></body></html>`;
}

const types=[...new Set(projects.map(p=>p.type).filter(Boolean))].sort();
const tag=p=>p.status&&p.status!=='Finished'?`<span class="tag">${esc(p.status)}</span>`:'';
const cards=projects.map(p=>`<a href="projects/${p.slug}/" data-type="${esc(p.type)}" data-find="${esc([p.title,p.type,p.wood,p.finish,p.status,p.body].join(' ').toLowerCase())}"><div class="pic">${p.photos[0]?`<img src="${p.photos[0].small}" alt="${esc(p.title)}" loading="lazy">`:'No photo yet'}${tag(p)}</div><h3>${esc(p.title)}</h3><span class="meta">${esc([p.wood,when(p.date)].filter(Boolean).join(', '))}</span></a>`).join('\n');
await fs.writeFile(OUT+'/index.html',page({up:'./',home:true,title:name,desc:intro||name,url:'/',image:projects[0]?.photos[0]?.big,body:`<section id="projects"><div class="head"><h2>Projects</h2>${projects.length>1?'<input id="q" type="search" placeholder="Search projects or wood" aria-label="Search projects">':''}</div>
${types.length>1?`<div class="row" id="chips" role="group" aria-label="Filter by type"><button aria-pressed="true" data-t="">All</button>${types.map(t=>`<button aria-pressed="false" data-t="${esc(t)}">${esc(t)}</button>`).join('')}</div>`:''}
<div id="note" role="status"${projects.length?' hidden':''}><h3>${projects.length?'No matches':'The first project is on its way'}</h3><p>${projects.length?'Try a different word or type.':'Nothing has been posted yet. Check back soon.'}</p></div>
<div id="grid">${cards}</div></section>`}));

for(const p of projects){
  const rows=[['Status',p.status],['Type',p.type],['Wood',p.wood],['Finish',p.finish],['Size',p.size],['Hours',p.hours],['Date',when(p.date)]].filter(r=>r[1]!=null&&r[1]!=='');
  const text=p.body.replace(/[#*_>`]/g,'').replace(/\s+/g,' ').trim(),desc=(text||[p.type,p.wood].filter(Boolean).join(', ')||p.title);
  const n=p.photos.length;
  await fs.mkdir(`${OUT}/projects/${p.slug}`,{recursive:true});
  await fs.writeFile(`${OUT}/projects/${p.slug}/index.html`,page({up:'../../',title:`${p.title} | ${name}`,desc:desc.length>155?desc.slice(0,154)+'…':desc,url:`/projects/${p.slug}/`,image:p.photos[0]?.big,body:`<article id="detail"><div class="row bar"><a class="btn" href="../../#projects">All projects</a></div>
${n?`<div id="reel" tabindex="0" aria-label="Project photos">${p.photos.map((x,i)=>`<img src="../../${x.big}" width="${x.w}" height="${x.h}" alt="${esc(p.title)}, photo ${i+1}"${i?' loading="lazy"':''}>`).join('')}</div>`:''}${n>1?`<div class="row ctl"><button id="prev">Previous</button><span class="meta" id="count">Photo 1 of ${n}</span><button id="next">Next</button></div>`:''}
<div class="cols"><div class="story"><h1>${esc(p.title)}</h1>${md(p.body)}</div><dl>${rows.map(r=>`<div><dt>${r[0]}</dt><dd>${esc(r[1])}</dd></div>`).join('')}</dl></div></article>`}));
}
for(const f of['style.css','site.js'])await fs.copyFile(f,OUT+'/'+f);
if(BASE){
  await fs.writeFile(OUT+'/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['/',...projects.map(p=>`/projects/${p.slug}/`)].map(u=>`<url><loc>${esc(BASE+u)}</loc></url>`).join('')}</urlset>`);
  await fs.writeFile(OUT+'/robots.txt',`User-agent: *\nAllow: /\nSitemap: ${BASE}/sitemap.xml\n`);
}
console.log(`Built ${projects.length} project page(s).`);
