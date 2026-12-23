import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
const p=await b.newPage({reducedMotion:'reduce',hasTouch:true})
p.on('console',m=>{if(m.type()==='error')console.log(m.text())})
p.on('pageerror',e=>console.log(e))
p.setDefaultTimeout(45000)
await p.goto('http://localhost:5190')
await p.waitForSelector('#targets a[style]')
await p.waitForTimeout(1500)
for(const [width,height] of [[1440,900],[390,844],[1024,768],[768,1024],[430,932],[360,800],[1920,1080]]){
await p.setViewportSize({width,height})
await p.waitForTimeout(800)
await p.screenshot({path:'qa/'+width+'.png'})
console.log(width,await p.evaluate(()=>[...document.querySelectorAll('#targets span')].filter(n=>n.offsetWidth).map(el=>{let r=el.getBoundingClientRect();return !el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))||r.x<0||r.right>innerWidth?el.textContent:''}).filter(Boolean)))
}
await b.close()
