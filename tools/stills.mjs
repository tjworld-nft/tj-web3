// 静止画：本だけを切り抜く（まわり13%は影の分で、はしへ行くほど消える）。 node tools/stills.mjs l|p 番号…
import { chromium } from 'playwright-core';
import fs from 'node:fs';fs.mkdirSync('.stills',{recursive:true});const [k,...S]=process.argv.slice(2),M=1.26;
const src=fs.readFileSync('app/components/book/BookSite.tsx','utf8');const BOX=JSON.parse(src.match(/const BOX = (\[\[.*?\]\]);/)[1]);
const b=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']});const g=await (await b.newContext({viewport:{width:1440,height:900}})).newPage();
await g.goto('http://localhost:3108/',{waitUntil:'load'});await g.waitForFunction(()=>document.documentElement.classList.contains('is-live'),null,{timeout:40000});await g.waitForTimeout(3500);
for(const s of S){const [x0,x1,y0,y1]=BOX[+s],W=k==='l'?(+s?1360:1080):900,f=k==='l'?(+s?.71:.91):(+s?.33:.42),q=W/(M*(x1-x0)),H=Math.round(M*(y1-y0)*q),Ch=Math.max(H,Math.round(2*q/f));
const d=await g.evaluate(async([s,W,H,Ch,q,x0,x1,y0,y1])=>{const K=__book;K.lays=null;const fit=2*q/Ch;K.layout={x:-(fit*(x0+x1)*Ch)/(2*W),y:-(fit*(y0+y1))/2,fit,fade:[0,0]};K.scale=1;K.size(W,Ch,1);await K.pose(s,170);K.still=172;K.paint();const c=document.querySelector('.stage canvas'),o=document.createElement('canvas');o.width=W;o.height=H;o.getContext('2d').drawImage(c,0,-(Ch-H)/2);return [o.toDataURL('image/png'),c.width,c.height]},[+s,W,H,Ch,q,x0,x1,y0,y1]);
fs.writeFileSync(`.stills/cut-${s}-${k}.png`,Buffer.from(d[0].split(',')[1],'base64'));console.log(s,k,W,H,Ch,d[1],d[2])}
await b.close();
