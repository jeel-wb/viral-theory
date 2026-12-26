import { chromium } from "playwright";
import assert from "node:assert/strict";
const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1280,height:720},reducedMotion:'reduce'});
const errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.goto(process.env.URL||'http://localhost:5190');
await p.waitForSelector('#targets a[style]:visible')
for(const [width,height,hash] of [[1280,720,'earth'],[390,844,'venus'],[390,844,'earth'],[1024,768,'saturn']]){
 await p.setViewportSize({width,height});await p.evaluate(h=>location.hash=h,hash)
 await p.waitForSelector('main.ready article[data-world='+hash+']:visible')
 await p.waitForTimeout(500)
 await p.screenshot({path:'evidence/'+hash+width+'.jpg'})
 console.log(width,hash)
}
await b.close();assert.deepEqual(errors,[])
