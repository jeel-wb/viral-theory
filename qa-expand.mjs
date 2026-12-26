import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--disable-webgl']})
for(const [width,height,section,count] of [[1440,900,'offline',2],[390,844,'digital',5]]){
const p=await b.newPage({viewport:{width,height},reducedMotion:'reduce'})
await p.goto((process.env.URL||'http://localhost:5190/')+'#'+section)
const [t]=await Promise.all([p.waitForEvent('popup'),p.click('#'+section+' .feature-art .expand')])
await t.waitForSelector('body.reading main.ready')
assert.equal(await t.locator('article:visible .offer[open]').count(),count)
assert.equal(await t.locator('article:visible li').count(),count*4)
assert(await t.locator('main').evaluate(m=>m.clientWidth===innerWidth && m.clientHeight===innerHeight && m.scrollWidth===m.clientWidth))
await t.screenshot({path:'/tmp/'+section+'16.jpg'})
await t.click('#back')
await t.waitForSelector('body:not(.reading) #'+section+':visible')
console.log(section,'passed')
}
await b.close()
