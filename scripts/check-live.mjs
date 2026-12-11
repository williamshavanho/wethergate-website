import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';

const origin=new URL(process.argv[2] || 'https://wethergate-website.shavsdesign.workers.dev').origin;
const pages=[];
async function walk(directory){
  for(const entry of await fs.readdir(directory,{withFileTypes:true})){
    const file=path.join(directory,entry.name);
    if(entry.isDirectory())await walk(file);
    else if(entry.name==='index.html')pages.push('/'+path.relative('dist',path.dirname(file)).replaceAll('\\','/')+'/');
  }
}
await walk('dist');
const failures=[];const assets=new Set();let checked=0;
async function request(route,method='GET'){
  const response=await fetch(new URL(route,origin),{method,signal:AbortSignal.timeout(30000)});
  return response;
}
async function pool(items,fn){let cursor=0;await Promise.all(Array.from({length:5},async()=>{while(cursor<items.length){const value=items[cursor++];try{await fn(value);}catch(error){failures.push(`${value}: ${error.message}`);}}}));}
await pool(pages,async raw=>{
  const route=raw==='//'?'/':raw;
  const response=await request(route);
  assert.ok(route==='/404/'?[200,404].includes(response.status):response.status===200,`Unexpected status ${response.status}`);
  assert.ok(response.headers.get('content-type')?.includes('text/html'));
  assert.ok(response.headers.get('content-security-policy'));
  assert.equal(response.headers.get('x-content-type-options'),'nosniff');
  const html=await response.text();
  assert.match(html,/<main\b/);
  assert.ok(html.includes(`href="${origin}${route}"`), 'Canonical URL does not match live host');
  for(const match of html.matchAll(/(?:src|href)="(\/(?:images|fonts|assets)\/[^"?#]+)"/g))assets.add(match[1]);
  checked++;
});
await pool([...assets],async route=>{
  const response=await request(route,'HEAD');assert.equal(response.status,200);
  assert.ok(!response.headers.get('content-type')?.includes('text/html'),'Asset returned HTML');
});
const missing=await request('/quality-review-missing-page/');assert.equal(missing.status,404);
const robots=await (await request('/robots.txt')).text();assert.ok(robots.includes(`${origin}/sitemap.xml`));
const sitemap=await (await request('/sitemap.xml')).text();assert.ok(sitemap.includes(`${origin}/shop/`));
if(failures.length){console.error(failures.join('\n'));process.exitCode=1;}
else console.log(`Live check passed: ${checked} pages, ${assets.size} assets, security headers, canonical URLs, robots, sitemap and custom 404.`);
