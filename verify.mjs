import {mkdirSync} from 'node:fs';mkdirSync('evidence',{recursive:true});
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
let b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
let p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'})
p.on('pageerror',e=>console.log(e.message))
await p.goto('http://localhost:5190')
await p.waitForSelector('#targets a.active[style]')
async function shot(name){await p.waitForTimeout(420);await p.screenshot({path:'evidence/'+name+'.jpg',quality:80});console.log(name)}
await shot('home11')
await p.tap('#prev')
await p.tap('#featured')
await p.waitForSelector('#why:visible')
await shot('why11')
await p.tap('#why [href="#digital"]')
await p.waitForSelector('#digital:visible')
await shot('digital11')
await p.keyboard.press('Escape')
await p.setViewportSize({width:1024,height:768})
await shot('tab11')
await p.setViewportSize({width:1280,height:720})
await shot('desk11')
for(let [hash,id] of Object.entries({sun:'about',venus:'why',jupiter:'offline',earth:'contact',mars:'process',saturn:'digital',mercury:'services',uranus:'solutions',neptune:'branding',pluto:'theory',directory:'directory'})){
 await p.evaluate(h=>location.hash=h,hash);await p.waitForSelector('#'+id+':visible')
 if(['venus','jupiter','directory'].includes(hash))await shot(hash+'11')
 console.log(hash,id)
}
await b.close()
