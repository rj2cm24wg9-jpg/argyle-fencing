// Argyle Fencing — recovered site behaviour (vanilla JS, no framework).
(function(){
  // Mobile menu
  var btn=document.querySelector('[aria-controls="mobile-menu"]'),menu=document.getElementById('mobile-menu');
  if(btn&&menu){btn.addEventListener('click',function(){var open=menu.hasAttribute('hidden');if(open){menu.removeAttribute('hidden');}else{menu.setAttribute('hidden','');}btn.setAttribute('aria-expanded',String(open));btn.setAttribute('aria-label',open?'Close menu':'Open menu');});}
  // Quote form prefill from ?service=&type=
  var q=new URLSearchParams(location.search);
  if(location.pathname==='/quote'){
    var svc=document.querySelector('select[name="service"]');
    if(svc&&q.get('service')){for(var i=0;i<svc.options.length;i++){if(svc.options[i].text.indexOf(q.get('service'))===0)svc.selectedIndex=i;}}
    if(q.get('type')==='site-visit'){var r=document.querySelector('input[name="requestType"][value="Site visit"]');if(r)r.checked=true;}
  }
  function note(form,msg,ok){var n=form.querySelector('[data-form-note]');if(!n){n=document.createElement('p');n.setAttribute('data-form-note','');n.className='border px-4 py-3 text-[15px]';form.appendChild(n);}n.textContent=msg;n.style.borderColor=ok?'#2e7d32':'#b3261e';n.style.color=ok?'#2e7d32':'#b3261e';}
  // Enquiry forms (contact + quote)
  document.querySelectorAll('form').forEach(function(form){
    if(form.closest('main')===null)return;
    form.addEventListener('submit',function(e){
      e.preventDefault();
      var data={page:location.pathname};
      new FormData(form).forEach(function(v,k){data[k]=v;});
      var consent=form.querySelector('input[name="consent"]');
      if(consent&&!consent.checked){note(form,'Please tick the consent box so we can respond to your enquiry.',false);return;}
      var submit=form.querySelector('[type="submit"]');if(submit)submit.disabled=true;
      var files=form.querySelector('input[type="file"]');
      var send=function(){
        fetch('/api/enquiry',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
        .then(function(r){return r.json().then(function(j){return{ok:r.ok,j:j};});})
        .then(function(res){if(res.ok){form.reset();note(form,'Thank you — your message has been sent. Brian will be in touch during opening hours.',true);}else{note(form,(res.j&&res.j.error)||'Sorry, sending failed. Please call 07742 720881 or email accounts@argylefencing.com.',false);}})
        .catch(function(){note(form,'Sorry, sending failed. Please call 07742 720881 or email accounts@argylefencing.com.',false);})
        .finally(function(){if(submit)submit.disabled=false;});
      };
      if(files&&files.files.length){
        data.photos=[];var pending=Math.min(files.files.length,4);
        Array.prototype.slice.call(files.files,0,4).forEach(function(f){
          var rd=new FileReader();rd.onload=function(){data.photos.push({name:f.name,data:String(rd.result).split(',')[1]});if(--pending===0)send();};rd.onerror=function(){if(--pending===0)send();};rd.readAsDataURL(f);
        });
      }else send();
    });
  });
  // Basket (example listings are price-on-request; basket sends an order request)
  var KEY='argyle-basket';
  function basket(){try{return JSON.parse(localStorage.getItem(KEY))||[];}catch(e){return[];}}
  function save(b){localStorage.setItem(KEY,JSON.stringify(b));}
  document.querySelectorAll('button').forEach(function(b){
    if(b.textContent.trim()==='Add to basket'){
      b.addEventListener('click',function(){
        var card=b.closest('article,li,div');var title='Product';
        var scope=b;for(var i=0;i<6&&scope;i++){scope=scope.parentElement;var h=scope&&scope.querySelector('h2,h3');if(h){title=h.textContent.trim();break;}}
        var items=basket();var found=items.find(function(x){return x.title===title;});
        if(found)found.qty++;else items.push({title:title,qty:1});
        save(items);b.textContent='Added to basket ✓';setTimeout(function(){b.textContent='Add to basket';},1800);
      });
    }
  });
  function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  var main=document.querySelector('main .animate-pulse');
  if(location.pathname==='/shop/basket'&&main){
    var items=basket();
    main.outerHTML=items.length?('<ul class="divide-y border">'+items.map(function(x,i){return '<li class="flex items-center justify-between px-4 py-3"><span>'+esc(x.title)+'</span><span>Qty '+x.qty+' <button data-remove="'+i+'" class="ml-4 underline">Remove</button></span></li>';}).join('')+'</ul><p class="mt-4 text-slate">Prices are confirmed with you directly. Payment is by cash on delivery or collection.</p><a href="/shop/checkout" class="mt-6 inline-flex bg-ink px-8 py-3 font-semibold text-white">Place order request</a>')
      :'<p class="text-slate">Your basket is empty. <a class="underline" href="/shop">Browse the shop</a>.</p>';
    document.querySelectorAll('[data-remove]').forEach(function(b){b.addEventListener('click',function(){var it=basket();it.splice(+b.getAttribute('data-remove'),1);save(it);location.reload();});});
  }
  if(location.pathname==='/shop/checkout'&&main){
    var items2=basket();
    main.outerHTML=(items2.length?'<ul class="mb-8 divide-y border">'+items2.map(function(x){return '<li class="flex justify-between px-4 py-3"><span>'+esc(x.title)+'</span><span>Qty '+x.qty+'</span></li>';}).join('')+'</ul>':'<p class="mb-8 text-slate">Your basket is empty.</p>')
      +'<form id="order-form" class="max-w-2xl space-y-5">'
      +['Full name|name|text','Phone number|phone|tel','Email address|email|email','Delivery / collection address|address|text'].map(function(f){var p=f.split('|');return '<label class="block"><span class="mb-1 block font-semibold">'+p[0]+' *</span><input required name="'+p[1]+'" type="'+p[2]+'" class="block w-full border bg-white px-4 py-3"></label>';}).join('')
      +'<label class="block"><span class="mb-1 block font-semibold">Notes (optional)</span><textarea name="notes" class="block w-full border bg-white px-4 py-3"></textarea></label>'
      +'<button class="bg-ink px-8 py-3 font-semibold text-white" type="submit">Send order request — pay cash on delivery/collection</button><p data-order-note></p></form>';
    var of=document.getElementById('order-form');
    of.addEventListener('submit',function(e){e.preventDefault();var data={items:basket()};new FormData(of).forEach(function(v,k){data[k]=v;});
      fetch('/api/order',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
      .then(function(r){if(!r.ok)throw new Error();sessionStorage.setItem('argyle-order','1');save([]);location.href='/shop/order-confirmation';})
      .catch(function(){of.querySelector('[data-order-note]').textContent='Sorry, sending failed. Please call 07742 720881 or email accounts@argylefencing.com.';});
    });
  }
  if(location.pathname==='/shop/order-confirmation'&&main){
    main.outerHTML='<div class="mx-auto max-w-2xl text-center"><h1 class="display text-5xl uppercase">Order placed</h1><p class="mt-4 text-slate">Thank you — your order request has been sent. Brian will confirm everything with you directly. Payment is by cash on delivery or collection.</p><a href="/shop" class="mt-8 inline-flex bg-ink px-8 py-3 font-semibold text-white">Back to shop</a></div>';
  }
})();
