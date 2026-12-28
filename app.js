const $ = s => document.querySelector(s)
const money = v => '₹' + v.toLocaleString('en-IN')
let books = [], cart = {}, available = true
const key = 'bookly-cart-v1'
function save(){
  try { localStorage.setItem(key, JSON.stringify(cart)) }
  catch { available = false }
  if (!available) $('#storage').textContent = 'Storage unavailable. The cart will last for this visit only.'
}
const wishlist = new Set()
const wishlistKey = 'bookly-saved'
function draw(){
  const q = $('#query').value.trim().toLowerCase()
  const category = $('#category').value
  const matches = books.filter(b => b.title.toLowerCase().includes(q) && (!category || b.category === category))
  $('#result').textContent = matches.length ? matches.length + (matches.length===1?' book':' books') : 'No books found. Clear filters to try again.'

  const order=$('#order').value
  if(order) matches.sort((a,b)=>order==='low'?a.price-b.price:b.price-a.price)
  $('#grid').innerHTML = matches.map(card).join('')
  drawSaved()
}
function cover(b){
  return `<div class="art" aria-hidden="true"><div class="cover ${b.id}"><em>BOOKLY • ${b.id}</em>${b.title}</div></div>`
}
function heart(b){
 const saved=wishlist.has(b.id)
 return `<button class="heart" data-save="${b.id}" aria-label="${saved?'Remove from':'Add to'} wishlist: ${b.title}" aria-pressed="${saved}">${saved?'♥':'♡'}</button>`
}
function card(b){
 return `<article>${cover(b)}${heart(b)}<h2><button class="detail" data-detail="${b.id}">${b.title}</button></h2><p>${b.author} · ${b.category}</p><div class="buy"><b>${money(b.price)}</b><button class="primary" data-id="${b.id}">Add to cart</button></div></article>`
}
function drawSaved(){
 $('#wishes').innerHTML=books.filter(b=>wishlist.has(b.id)).map(card).join('')||'<p>Choose the heart on a book to save it here.</p>'
 $('nav [data-view=saved]').textContent='Wishlist ('+wishlist.size+')'
}
$('#close').onclick=()=>$('#details').close()
document.addEventListener('click',e=>{
 const {detail,save:id}=e.target.dataset
 if(detail){
   const b=books.find(x=>x.id===detail)
   $('#inside').innerHTML=`${cover(b)}<h2 id="detailTitle">${b.title}</h2><small>${b.author} · ${b.category}</small><p>${b.description}</p><div class="buy"><b>${money(b.price)}</b><button class="primary" data-id="${b.id}">Add to cart</button></div>`
   $('#details').showModal()
 }
 if(id){
   if(wishlist.has(id))wishlist.delete(id)
   else wishlist.add(id)
   try{localStorage.setItem(wishlistKey,JSON.stringify([...wishlist]))}catch{$('#storage').textContent='Wishlist available for this visit only.'}
   const parent=e.target.closest('section')
   draw()
   const next=parent.querySelector('[data-save="'+id+'"]')||parent.querySelector('button')
   next?.focus({preventScroll:true})
 }
})
function renderCart(){
  let total=0, count=0
  $('#rows').innerHTML=books.filter(b=>cart[b.id]).map(b=>{
    const n=cart[b.id]
    count+=n
    total+=n*b.price
    return `<div class="row"><div><h3>${b.title}</h3>${money(b.price)} per copy</div><label>Qty <input aria-label="Quantity for ${b.title}" type="number" min="1" max="99" step="1" value="${n}" data-id="${b.id}"></label><b>${money(n*b.price)}</b><button data-id="${b.id}">Remove</button></div>`
  }).join('') || 'Your cart is empty.'
  $('#sum').textContent='Subtotal  '+money(total)
  $('nav [data-view=basket]').textContent='Cart ('+count+')'
}
document.querySelectorAll('[data-view]').forEach(btn=>btn.onclick=()=>{
  document.querySelectorAll('section').forEach(s=>s.hidden=s.id!==btn.dataset.view)
  document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-current',b.dataset.view===btn.dataset.view))
  if(available) $('#notice').textContent=''
  $('form').reset()
  $('#message').textContent=''
  window.scrollTo(0,0)
})
$('nav button').click()
$('#query').oninput=draw
$('#order').onchange=$('#category').onchange=draw
$('#clear').onclick=()=>{ $('#order').value=$('#query').value=$('#category').value='';draw() }
$('#inside').onclick=$('#wishes').onclick=$('#grid').onclick=e=>{
  const id=e.target.dataset.id
  if(!id)return
  if($("#details").open)$("#details").close()
  if(cart[id]===99){$('#notice').textContent='Maximum 99 copies.';return}
  cart[id]=(cart[id]||0)+1
  $('#notice').textContent=books.find(b=>b.id===id).title+' added to cart.'
  save();renderCart()
}
$('#rows').onchange=e=>{
  const input=e.target,id=input.dataset.id,n=input.valueAsNumber
  if(!Number.isInteger(n)||n<1||n>99){
    input.value=cart[id];$('#notice').textContent='Enter a whole number from 1 to 99.';return
  }
  cart[id]=n
  $('#notice').textContent=''
  save()
  // Preserve the current row and the pending click target during blur.
  input.closest('.row').querySelector('b').textContent=money(n*books.find(b=>b.id===id).price)
  $('#sum').textContent='Subtotal  '+money(books.reduce((s,b)=>s+(cart[b.id]||0)*b.price,0))
  $('nav [data-view=basket]').textContent='Cart ('+Object.values(cart).reduce((s,n)=>s+n,0)+')'
}
$('#rows').onclick=e=>{
  if(e.target.tagName!=='BUTTON')return
  delete cart[e.target.dataset.id];$('#notice').textContent='';save();renderCart()
}
const form=$('form'),[email,pw,confirmPW]=form.querySelectorAll('input')
$('#toggle').onclick=()=>{
  form.reset();$('#message').textContent=''
  const login=$('#repeat').hidden=!$('#repeat').hidden
  $('form .primary').textContent=login?'Check login':'Check registration'
  $('#toggle').textContent=login?'Switch to registration':'Switch to login'
}
form.onsubmit=e=>{
  e.preventDefault()
  const fail=!email.validity.valid?'Enter a valid email address.':!pw.value?'Enter a password.':!$('#repeat').hidden&&pw.value!==confirmPW.value?'Passwords do not match.':''
  $('#message').textContent=fail||'Input valid. No account data sent.'
  if(!fail)form.reset()
}
async function start(){
  try{
    const res=await fetch('books.json')
    if(!res.ok)throw Error()
    books=await res.json()
  }catch{
    $('#result').textContent='Catalogue unavailable. Reload to retry.'
    document.querySelectorAll('.tools > *').forEach(x=>x.disabled=true)
    $('nav [data-view=basket]').disabled=true
    return
  }
  try{
    const saved=JSON.parse(localStorage.getItem(key)||'{}')
    for(const {id} of books)if(Number.isInteger(saved[id])&&saved[id]>0&&saved[id]<=99)cart[id]=saved[id]
  }catch(e){
    if(e instanceof SyntaxError)$('#notice').textContent='Unreadable cart. Starting with an empty selection.'
    else available=false
  }
  try{
    const ids=JSON.parse(localStorage.getItem(wishlistKey)||'[]')
    if(Array.isArray(ids))for(const b of books)if(ids.includes(b.id))wishlist.add(b.id)
  }catch{}
  draw();renderCart();save()
}
start()
let timer
new MutationObserver(()=>{
  clearTimeout(timer)
  if($('#notice').textContent)timer=setTimeout(()=>$('#notice').textContent='',4200)
}).observe($('#notice'),{childList:true})
