// Yume Ramen - bestelwebsite met HTML, CSS, JavaScript en localStorage.
// Productfoto's: echte foto's van Wikimedia Commons, geen AI-afbeeldingen. Zie FOTOBRONNEN.md.
const gerechten = [
  {id:1,naam:'Tonkotsu Ramen',cat:'Ramen',prijs:14.50,tekst:'Romige bouillon, mals vlees, ei en verse noedels.',foto:'https://commons.wikimedia.org/wiki/Special:FilePath/Ikkousha_tonkotsu_bowl.jpg?width=900'},
  {id:2,naam:'Miso Ramen',cat:'Ramen',prijs:13.50,tekst:'Diepe misosmaak met groenten en zachte noedels.',foto:'https://commons.wikimedia.org/wiki/Special:FilePath/Gyukotsu_miso_ramen_01.jpg?width=900'},
  {id:3,naam:'Spicy Ramen',cat:'Ramen',prijs:14.00,tekst:'Pittige bouillon met chili en Japanse kruiden.',foto:'https://commons.wikimedia.org/wiki/Special:FilePath/Takeout%20spicy%20miso%20ramen.jpg?width=900'},
  {id:4,naam:'Gyoza',cat:'Bijgerechten',prijs:6.50,tekst:'Gebakken Japanse dumplings om te delen.',foto:'https://commons.wikimedia.org/wiki/Special:FilePath/Japanese_pan_fried_gyoza.jpg?width=900'},
  {id:5,naam:'Japanse thee',cat:'Dranken',prijs:3.50,tekst:'Een lichte, verfrissende groene thee.',foto:'https://commons.wikimedia.org/wiki/Special:FilePath/Cup_of_green_tea.jpg?width=900'},
  {id:6,naam:'Mochi',cat:'Desserts',prijs:5.50,tekst:'Zachte Japanse rijstcakejes als afsluiter.',foto:'https://commons.wikimedia.org/wiki/Special:FilePath/Daifuku_close-up.jpg?width=900'}
];
const euro=n=>'€ '+n.toFixed(2).replace('.',',');
const getCart=()=>JSON.parse(localStorage.getItem('yume-cart')||'[]');
const setCart=items=>{localStorage.setItem('yume-cart',JSON.stringify(items));updateCounter();};
const findDish=id=>gerechten.find(g=>g.id===Number(id));
const subtotal=()=>getCart().reduce((total,item)=>{let dish=findDish(item.id);return total+(dish?dish.prijs*item.aantal:0);},0);
const discountAmount=()=>0;
const orderTotal=(type='bezorgen')=>subtotal()+deliveryCost(type);
const deliveryCost=(type='bezorgen')=>subtotal()>0&&type==='bezorgen'?2.50:0;
function updateCounter(){let count=getCart().reduce((sum,item)=>sum+item.aantal,0);document.querySelectorAll('#cart-count').forEach(el=>el.textContent=count);}
function toast(message){let old=document.querySelector('.toast');if(old)old.remove();let box=document.createElement('div');box.className='toast';box.textContent=message;document.body.appendChild(box);setTimeout(()=>box.remove(),2400);}
function addToCart(id,amount=1){let items=getCart();let current=items.find(x=>x.id===Number(id));if(current)current.aantal+=amount;else items.push({id:Number(id),aantal:amount});setCart(items);toast('Toegevoegd aan je winkelwagen');}
function productCard(g){return `<article class="product-card"><a href="productpagina.html?id=${g.id}"><img src="${g.foto}" alt="${g.naam}" loading="lazy"></a><div class="product-card-content"><div class="category">${g.cat}</div><a href="productpagina.html?id=${g.id}"><h3>${g.naam}</h3></a><p>${g.tekst}</p><div class="product-bottom"><span class="price">${euro(g.prijs)}</span><button class="add-button" aria-label="Voeg ${g.naam} toe" data-add="${g.id}">+</button></div></div></article>`;}
function drawMenu(cat='Alles'){let grid=document.querySelector('#menu-grid');if(!grid)return;let chosen=cat==='Alles'?gerechten:gerechten.filter(g=>g.cat===cat);grid.innerHTML=chosen.map(productCard).join('');}
function drawFeatured(){let grid=document.querySelector('#featured-products');if(grid)grid.innerHTML=gerechten.slice(0,3).map(productCard).join('');}
function drawDetail(){let el=document.querySelector('#product-detail');if(!el)return;let id=new URLSearchParams(location.search).get('id')||1;let g=findDish(id);if(!g){el.textContent='Dit gerecht is niet gevonden.';return;}el.innerHTML=`<img src="${g.foto}" alt="${g.naam}"><div><div class="eyebrow">${g.cat} / YUME RAMEN</div><h1>${g.naam}<span class="dot">.</span></h1><div class="price">${euro(g.prijs)}</div><p>${g.tekst}</p><p>Bereid in de sfeer van een traditionele Japanse ramenbar.</p><div class="quantity"><button data-qty="-1">−</button><strong id="quantity">1</strong><button data-qty="1">+</button></div><div class="detail-buttons"><button class="btn btn-red" id="detail-add">Toevoegen aan winkelwagen <span>↗</span></button><a class="text-link" href="menupagina.html">Verder kijken</a></div></div>`;let number=1;el.querySelectorAll('[data-qty]').forEach(b=>b.addEventListener('click',()=>{number=Math.max(1,number+Number(b.dataset.qty));el.querySelector('#quantity').textContent=number;}));el.querySelector('#detail-add').addEventListener('click',()=>addToCart(g.id,number));}
function changeCount(id,diff){let arr=getCart();let item=arr.find(x=>x.id===Number(id));if(!item)return;item.aantal+=diff;arr=arr.filter(x=>x.aantal>0);setCart(arr);drawCart();}
function drawCart(){let el=document.querySelector('#cart-items');if(!el)return;let arr=getCart();if(!arr.length){el.innerHTML='<div class="empty"><h2>Je winkelwagen is leeg.</h2><p>Bekijk de menukaart en kies je favoriete gerechten.</p><a class="btn btn-red" href="menupagina.html">Naar de menukaart ↗</a></div>';}else{el.innerHTML=arr.map(x=>{let g=findDish(x.id);if(!g)return '';return `<div class="cart-item"><img src="${g.foto}" alt="${g.naam}"><div class="cart-item-info"><div class="category">${g.cat}</div><h3>${g.naam}</h3><div class="price">${euro(g.prijs*x.aantal)}</div><div class="cart-actions"><button class="small-btn" data-change="-1" data-id="${g.id}">−</button><span>${x.aantal}</span><button class="small-btn" data-change="1" data-id="${g.id}">+</button><button class="remove-btn" data-remove="${g.id}">Verwijderen</button></div></div></div>`;}).join('');}document.querySelector('#cart-subtotal').textContent=euro(subtotal());document.querySelector('#cart-delivery').textContent=euro(deliveryCost());document.querySelector('#cart-total').textContent=euro(orderTotal());document.querySelector('#checkout-link').style.display=arr.length?'flex':'none';}
function initAddressLookup(){
 const form=document.querySelector('#checkout-form'); if(!form)return;
 const btn=document.querySelector('#find-address');const feedback=document.querySelector('#address-feedback');
 const postal=form.elements.postal;const house=form.elements.house_number;
 async function lookUp(){
   const code=postal.value.replace(/\s/g,'').toUpperCase();const number=house.value.trim();
   if(!/^[1-9][0-9]{3}[A-Z]{2}$/.test(code)||!/^\d+[A-Za-z]?$/.test(number)){feedback.textContent='Vul een geldige postcode en huisnummer in.';return;}
   btn.disabled=true;feedback.textContent='Adres zoeken...';
   try{
     const query=new URLSearchParams({q:code+' '+number,rows:'8',fq:'type:adres'});
     const res=await fetch('https://api.pdok.nl/bzk/locatieserver/search/v3_1/free?'+query);
     if(!res.ok)throw Error('Onbereikbaar');
     const data=await res.json();
     const matches=data.response?.docs||[];
     const candidate=matches.find(x=>x.postcode?.replace(/\s/g,'')===code && String(x.huisnummer)===number);
     if(!candidate){feedback.textContent='Geen exact adres gevonden. Vul de straat en plaats zelf in.';return;}
     form.elements.street.value=candidate.straatnaam||'';
     form.elements.city.value=candidate.woonplaatsnaam||'';
     postal.value=code.slice(0,4)+' '+code.slice(4);
     feedback.textContent='Adres gevonden. Controleer of de gegevens kloppen.'; postal.dispatchEvent(new Event('change'));
   }catch(e){feedback.textContent='Adreszoekfunctie tijdelijk niet beschikbaar. Vul het adres handmatig in.';}
   finally{btn.disabled=false;}
 }
 btn.addEventListener('click',lookUp);
 house.addEventListener('change',()=>{if(postal.value&&house.value)lookUp();});
}
function initCheckout(){
 const form=document.querySelector('#checkout-form');if(!form)return;
 if(!getCart().length){location.href='winkelmand.html';return;}
 const address=form.querySelector('#address-fields');const lines=document.querySelector('#checkout-lines');
 const feedback=document.querySelector('#checkout-feedback');
 function update(){
   const delivery=form.elements.delivery.value;
   address.hidden=delivery==='afhalen';address.querySelectorAll('input').forEach(el=>{if(el.name!=='addition')el.required=delivery==='bezorgen';});
   lines.innerHTML=getCart().map(x=>{let g=findDish(x.id);return g?`<div class="checkout-line"><span>${x.aantal} × ${g.naam}</span><span>${euro(g.prijs*x.aantal)}</span></div>`:'';}).join('')+`<div class="checkout-line"><span>Bezorgkosten</span><span>${euro(deliveryCost(delivery))}</span></div>`;
   document.querySelector('#checkout-total').textContent=euro(orderTotal(delivery));
 }
 // Het exacte kortingsbedrag wordt bij de bestelling definitief door PHP berekend.
 let previewVersion=0;
 async function previewDiscount(){
   const version=++previewVersion;
   const row=document.querySelector('#checkout-discount-row');
   const email=form.elements.email.value.trim();const phone=form.elements.phone.value.trim();
   const postcode=form.elements.postal.value.trim();const house=form.elements.house_number.value.trim();
   const type=form.elements.delivery.value;
   if(!email.includes('@')||phone.replace(/\D/g,'').length<8||(type==='bezorgen'&&(!/^[1-9][0-9]{3}\s?[a-zA-Z]{2}$/.test(postcode)||!house))){
      row.hidden=true;update();return;
   }
   try{
     const response=await fetch('../api/quote.php',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,phone,postal:postcode,house_number:house,addition:form.elements.addition.value,delivery:type})});
     if(!response.ok)throw Error('Controle niet beschikbaar');const data=await response.json();
     if(version!==previewVersion)return;
     const amount=data.eligible?Math.round(subtotal()*15)/100:0;
     row.hidden=amount<=0;
     document.querySelector('#checkout-discount').textContent=amount?'− '+euro(amount):'';
     document.querySelector('#checkout-total').textContent=euro(orderTotal(type)-amount);
   }catch(e){if(version===previewVersion){row.hidden=true;update();}}
 }
 form.querySelectorAll('[name="delivery"]').forEach(x=>x.addEventListener('change',()=>{update();previewDiscount();}));
 for(const field of ['email','phone','postal','house_number','addition'])form.elements[field].addEventListener('change',previewDiscount);
 update();initAddressLookup();
 form.addEventListener('submit',async e=>{
   e.preventDefault();if(!form.reportValidity())return;
   const btn=form.querySelector('button[type="submit"]');btn.disabled=true;feedback.textContent='Bestelling voorbereiden...';
   const data={first:form.elements.first.value,last:form.elements.last.value,email:form.elements.email.value,phone:form.elements.phone.value,delivery:form.elements.delivery.value,postal:form.elements.postal.value,house_number:form.elements.house_number.value,street:form.elements.street.value,addition:form.elements.addition.value,city:form.elements.city.value,items:getCart()};
   try{
      const res=await fetch('../api/create-payment.php',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
      const result=await res.json();
      if(!res.ok||!result.checkoutUrl)throw Error(result.error||'Bestelling starten is niet gelukt.');
      sessionStorage.setItem('yume-pending',JSON.stringify({order:result.order,token:result.token}));
      location.href=result.checkoutUrl;
   }catch(err){feedback.textContent=err.message+' Controleer de PHP-server en SQLite-instellingen.';btn.disabled=false;}
 });
}
async function loadPaymentStatus(){
 let state;try{state=JSON.parse(sessionStorage.getItem('yume-pending')||'null');}catch(e){return null;}
 const url=new URLSearchParams(location.search);const order=url.get('order')||state?.order;const token=url.get('token')||state?.token;
 if(!order||!token)return null;
 const resp=await fetch('../api/payment-status.php?'+new URLSearchParams({order,token}));
 if(!resp.ok)throw Error('Status niet beschikbaar');return await resp.json();
}
function getOrderCredentials(){
 let saved=null;try{saved=JSON.parse(sessionStorage.getItem('yume-pending')||'null');}catch(e){}
 const args=new URLSearchParams(location.search);
 const order=args.get('order')||saved?.order;const token=args.get('token')||saved?.token;
 return order&&token?{order,token}:null;
}
async function paymentInfo(){
 const c=getOrderCredentials();if(!c)return null;
 const res=await fetch('../api/payment-status.php?'+new URLSearchParams(c));
 if(!res.ok)throw Error('Bestelling niet gevonden');return await res.json();
}
function initSimulatedPayment(){
 const form=document.querySelector('#simulated-payment');if(!form)return;
 const feedback=document.querySelector('#pay-feedback');
 paymentInfo().then(info=>{
  if(!info){feedback.textContent='Geen bestelling gevonden. Begin bij de winkelwagen.';form.querySelector('button').disabled=true;return;}
  document.querySelector('#payment-number').textContent='Bestelnummer: '+info.number;
  document.querySelector('#payment-total').textContent=euro(info.total);
  document.querySelector('#payment-discount').textContent=info.discount?'− '+euro(info.discount):'Niet van toepassing';
  if(info.status==='simulated_paid')form.querySelector('button').textContent='Bestelling al afgerond';
 }).catch(e=>{feedback.textContent=e.message;form.querySelector('button').disabled=true;});
 form.addEventListener('submit',async e=>{
  e.preventDefault();const c=getOrderCredentials();if(!c)return;
  const button=form.querySelector('button');button.disabled=true;feedback.textContent='Betaling verwerken...';
  try{
   const res=await fetch('../api/complete-payment.php',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...c,method:form.elements['payment-method'].value})});
   const data=await res.json();if(!res.ok)throw Error(data.error||'Betaling verwerken mislukt');
   location.href='bestelbevestiging.html?'+new URLSearchParams(c);
  }catch(err){feedback.textContent=err.message;button.disabled=false;}
 });
}
function drawConfirmation(){
 const el=document.querySelector('#confirmation-details');if(!el)return;
 paymentInfo().then(info=>{
  if(!info){el.textContent='Geen bestelling gevonden.';return;}
  el.textContent='Bestelnummer '+info.number+' · '+euro(info.total)+' · '+info.statusText;
  const p=document.querySelector('.center-panel > p');
  if(info.status==='simulated_paid'){
   setCart([]);
   if(p)p.textContent='Je bestelling is geregistreerd. De betaling was een simulatie; er is geen geld afgeschreven.';
  }else if(p)p.textContent='De bestelling is aangemaakt, maar er is nog geen betaalmethode bevestigd.';
 }).catch(e=>{el.textContent='Bestelstatus is momenteel niet beschikbaar.';});
}
function drawStatus(){
 const number=document.querySelector('#order-number');if(!number)return;
 paymentInfo().then(info=>{
  if(!info){number.textContent='Geen bestelling';return;}
  number.textContent=info.number;
  document.querySelector('#status-heading').textContent=info.status==='simulated_paid'?'Bestelling geregistreerd':'Wachten op betaalkeuze';
  document.querySelector('#status-description').textContent=info.statusText+' · Geen live keukenstatus.';
  document.querySelector('#order-info').textContent='Totaal '+euro(info.total)+' · '+(info.method||'Nog geen betaalmethode');
  const el=document.querySelector('#order-items');el.innerHTML='';
  for(const item of info.items||[]){const g=findDish(item.id);if(g){const line=document.createElement('p');line.textContent=item.aantal+' × '+g.naam;el.appendChild(line);}}
  document.querySelectorAll('.progress-step').forEach((node,i)=>{node.classList.toggle('active',i===0);node.classList.remove('done');});
 }).catch(e=>{document.querySelector('#status-heading').textContent='Status niet beschikbaar';});
}
document.addEventListener('click',e=>{let add=e.target.closest('[data-add]');if(add)addToCart(add.dataset.add);let change=e.target.closest('[data-change]');if(change)changeCount(change.dataset.id,Number(change.dataset.change));let remove=e.target.closest('[data-remove]');if(remove){setCart(getCart().filter(x=>x.id!==Number(remove.dataset.remove)));drawCart();}});
document.addEventListener('DOMContentLoaded',()=>{document.querySelectorAll('[data-nav]').forEach(a=>a.classList.toggle('current',a.dataset.nav===document.body.dataset.page));updateCounter();drawMenu();drawFeatured();drawDetail();drawCart();initCheckout();drawConfirmation();drawStatus();initSimulatedPayment();document.querySelectorAll('[data-category]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-category]').forEach(x=>x.classList.remove('active'));b.classList.add('active');drawMenu(b.dataset.category);}));});
