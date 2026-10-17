import puppeteer from 'puppeteer';
import fs from 'node:fs';
const browser=await puppeteer.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const page=await browser.newPage();
await page.setRequestInterception(true);
page.on('request',request=>request.url().startsWith('http://127.0.0.1:5185/')&&request.method()==='GET'?request.continue():request.abort());
let errors=[];page.on('pageerror',error=>errors.push(error.message));
fs.mkdirSync('artifacts/workspace-review',{recursive:true});
const routes=['/admin',...['projects','clients','team','access','crm','quotes','billing','payments','content','portfolio','management','resources','leads','blog','dialog'].map(p=>'/admin/'+p),...['projects','quotes','payment-plans','invoices','payments','documents'].map(p=>'/client/'+p)];
const results=[];
try{
for(const width of [1440,390]){
 await page.setViewport({width,height:1000});
 for(const route of routes){
  errors=[];await page.goto('http://127.0.0.1:5185/.workspace-review.html?page='+encodeURIComponent(route),{waitUntil:'domcontentloaded'});await new Promise(r=>setTimeout(r,650));
  const state=await page.evaluate(()=>({heading:document.querySelector('h1,h2')?.innerText,documentOverflow:document.documentElement.scrollWidth>innerWidth+1,contentOverflow:document.querySelector('.workspace-content')?.scrollWidth>document.querySelector('.workspace-content')?.clientWidth+1,mainColor:document.querySelector('.workspace-content')&&getComputedStyle(document.querySelector('.workspace-content')).color}));
  await page.screenshot({path:'artifacts/workspace-review/'+route.slice(1).replaceAll('/','--')+'-'+width+'.png'});
  results.push({route,width,...state,errors:[...errors],sampleData:true});fs.writeFileSync('artifacts/workspace-review/manifest.json',JSON.stringify(results,null,2));console.log(route,width,JSON.stringify(state),errors);
 }
}
}finally{await browser.close();}
