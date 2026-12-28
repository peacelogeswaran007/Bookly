const { chromium } = require('playwright');
const { once } = require('node:events');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const server = require('./server')(0);
async function run() {
  await once(server,'listening');
  const browser = await chromium.launch({executablePath:process.env.CHROME});
  try {
    console.log('Chromium',browser.version());
    const p=await browser.newPage({viewport:{width:1160,height:740}});
    p.setDefaultTimeout(60000);
    const check=(name,ok)=>{assert.ok(ok,name);console.log(name,'PASS')};
    const click=s=>p.click(s);
    const text=s=>p.innerText(s);
    const ids=()=>p.locator('#grid button.primary').evaluateAll(els=>els.map(e=>e.dataset.id).join(','));
    const total=async n=>(await text('#sum')).endsWith('₹'+n);
    const fits=()=>p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth &&
      [...document.querySelectorAll('input,button,select')].filter(e=>e.offsetWidth)
      .every(e=>e.getBoundingClientRect().left>=0 && e.getBoundingClientRect().right<=innerWidth));
    const qty=async n=>{await p.fill('.row input',n); await p.press('.row input','Tab')};
    fs.mkdirSync('captures',{recursive:true});
    const shot=name=>p.screenshot({path:'captures/'+name+'.png',fullPage:false});
    await p.goto('http://127.0.0.1:'+server.address().port);
    await p.waitForSelector('article');
    check('01 catalogue',await ids()===require('./shop/books.json').map(b=>b.id).join(',')); await shot('catalogue');
    await p.fill('#query',' JAVA ');
    check('02 search',await ids()==='B01,B03'); await shot('search');
    await p.selectOption('#category','Databases');
    check('03 combined filters',await ids()==='' && (await text('#result')).includes('No books')); await shot('empty');
    await click('#clear');
    check('04 reset',await ids()===require('./shop/books.json').map(b=>b.id).join(','));
    await click('#grid [data-id=B01]'); await p.selectOption('#category','Databases');
    await click('#grid [data-id=B02]'); await click('[data-view=basket]');
    check('05 retained selection',await total('750')); await shot('pair');
    await click('#basket [data-view=books]'); await click('#clear');
    await click('#grid [data-id=B01]'); await click('[data-view=basket]');
    check('06 repeated addition',await total('1,100') && await p.locator('.row').count()===2 && await text('nav button:last-child')==='Cart (3)'); await shot('cart');
    await p.setViewportSize({width:320,height:740});
    check('07 mobile cart',await fits()); await shot('mobile');
    await click('#rows button[data-id=B02]');
    check('08 removal',await total('700'));
    await p.reload(); await p.waitForSelector('article'); await click('[data-view=basket]');
    check('09 reload',await total('700') && await p.inputValue('.row input')==='2');
    await qty('1.5');
    check('10 invalid input',await total('700') && await p.inputValue('.row input')==='2' && (await text('#notice')).includes('whole number')); await shot('invalid');
    await qty('1'); check('11 quantity',await total('350'));
    await click('.row button');
    check('12 empty cart',await total('0') && (await text('#rows')).includes('empty')); await shot('zero');
    await click('nav button'); await shot('phone'); check('13 mobile catalogue',await fits());
    await click('[data-view=account]'); await p.fill('input[type=email]','reader@example.com');
    await p.fill('form label:nth-child(2) input','fictional'); await p.fill('#repeat input','different'); await click('form .primary');
    check('14 mismatch',(await text('#message')).includes('do not match')); await shot('form');
    await click('#toggle'); await p.fill('input[type=email]','reader'); await click('form .primary');
    check('15 email',(await text('#message')).includes('valid email'));
    await p.fill('input[type=email]','reader@example.com'); await p.fill('form label:nth-child(2) input','fictional'); await click('form .primary');
    check('16 valid form',(await text('#message')).includes('Input valid') && await p.inputValue('input[type=email]')==='');
    await p.evaluate(()=>localStorage.setItem('bookly-cart-v1','bad'));
    await p.reload(); await p.waitForSelector('article');
    check('17 bad storage',(await text('#notice')).includes('Unreadable') && await total('0'));
    await p.route('**/books.json',route=>route.fulfill({status:404,body:'missing'}));
    await p.reload(); await p.waitForSelector('#result:not(:empty)');
    check('18 loading error',(await text('#result')).includes('unavailable')); await shot('missing');
    await p.unroute('**/books.json'); await p.reload();await p.waitForSelector('article');
    await click('#grid [data-id=B01]');await click('[data-view=basket]');
    await p.fill('.row input','2');await click('.row button');
    check('19 remove immediately after edit',await total('0') && await p.locator('.row').count()===0);
    await click('nav button');
    await p.selectOption('#order','low');
    const sorted = require('./shop/books.json').slice().sort((a,b)=>a.price-b.price).map(b=>b.id)
    check('20 ascending price',await ids()===sorted.join(','));
    await p.selectOption('#order','high');
    check('21 descending price',await ids()===sorted.reverse().join(','));
    await click('#clear'); await click('[data-detail=B01]');
    check('22 details', (await text('#inside')).includes('pocket calculator') && await fits()); await shot('details');
    await click('#close');await click('[data-save=B01]');await p.reload();await p.waitForSelector('article');await click('[data-view=saved]');
    check('23 saved wishlist',await p.locator('#wishes article').count()===1 && (await text('#wishes')).includes('JavaScript Basics') && await fits());await shot('wishlist');
    await click('#wishes [data-id=B01]'); await click('#wishes [data-save=B01]');
    check('24 independent wishlist', await p.locator('#wishes article').count()===0 && await total('350'));

  } finally {await browser.close()}
}
run().catch(err=>{console.error(err);process.exitCode=1}).finally(()=>server.close());
