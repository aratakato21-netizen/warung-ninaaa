const catalog=[
 ['Senja di Kamakura','Wallpaper · PNG','Langit sore, bunga sakura, dan laut di ujung rel. Ilustrasi digital untuk latar layar kamu.',15000],
 ['Mochi si Kucing','Stiker · PNG','Satu lembar berisi enam ekspresi Mochi, dari ngantuk sampai jatuh cinta.',10000],
 ['Lavender Beats','Avatar · PNG','Potret anime bernuansa lilac untuk foto profil dan koleksi pribadi.',25000],
 ['Sore di Kafe','Ilustrasi · PNG','Ilustrasi meja gambar, secangkir latte, dan cahaya sore untuk menemani waktu santaimu.',20000]
].map(([title,format,desc,price],i)=>({id:i+1,title,format,desc,price,img:'karya'+i+'.png',url:''}))
let state={products:catalog,sales:[]},db,current=0
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;")
const valid=s=>/^https:\/\/(drive|docs)\.google\.com\/[^\s]+$/i.test(s)
const label=['Menunggu verifikasi','Disetujui','Ditolak']
const lock='<svg viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/></svg>'
const openBox=(title,body)=>{content.innerHTML='<h2 class=center>'+esc(title)+'</h2>'+body;if(!modal.open)modal.showModal();modal.scrollTop=0}
const btn=(txt,fn,cls='primary')=>'<button type="button" class="'+cls+'" onclick="'+fn+'">'+txt+'</button>'
function page(i){
 current=i;modal.close()
 ;[shop,support,orders].forEach((el,j)=>{el.hidden=i!==j;let b=document.querySelectorAll('.tabs button')[j];b.classList.toggle('active',i===j);b.setAttribute('aria-pressed',i===j)})
 const list=state.sales
 shop.innerHTML='<div class=catalog>'+state.products.map(p=>{
 let o=list.find(o=>o.p.id===p.id),owned=o?.status===1,waiting=o?.status===0
 return `<button class=product onclick="detail(${p.id})"><img class=cover alt="" src="${esc(p.img)}"><span class=pill>${owned?'✓ Terbuka':waiting?'Menunggu':lock+' Eksklusif'}</span><span class=info><strong>${esc(p.title)}</strong><small>${esc(p.format)}</small><span class=row>${money(p.price)}<span class=cta>${owned?'Buka':waiting?'Status':'Beli'}</span></span></span></button>`
 }).join('')+'</div>'+(state.products.length?'':'<div class=card>Belum ada konten di etalase.</div>')
 orders.innerHTML=list.length?list.map(o=>`<div class=card><div class=row><img src="${esc(o.p.img)}" alt=""><div><b>${esc(o.p.title)}</b><small>#${o.id} · ${money(o.p.price)}</small><b class=pink>${label[o.status]}</b></div>${btn(['Lihat status','Buka konten','Cek alasan'][o.status],'statusBox('+o.id+')','soft')}</div></div>`).join(''):'<div class=card><h2 class=center>Belum ada pembelian</h2><p>Konten yang kamu beli akan muncul di sini.</p>'+btn('Lihat etalase','page(0)')+'</div>'
}
function init(){
 page(0)
 try{
 let req=indexedDB.open('warung-ninaaa',1)
 req.onupgradeneeded=()=>req.result.createObjectStore('demo')
 req.onsuccess=()=>{db=req.result;let r=db.transaction('demo').objectStore('demo').get('state');r.onsuccess=()=>{if(r.result){state=r.result;page(current)}}}
 }catch{}
}
function persist(){
 page(current)
 try{let tx=db.transaction('demo','readwrite');tx.objectStore('demo').put(state,'state');tx.onabort=warn}catch{warn()}
}
function warn(){document.querySelector('footer').textContent='Penyimpanan browser tidak tersedia. Perubahan hanya berlaku sampai halaman dimuat ulang.'}
const product=id=>state.products.find(p=>p.id===id)
const sale=id=>state.sales.find(o=>o.id===id)
function detail(id){
 let o=state.sales.find(o=>o.p.id===id)
 if(o&&o.status!==2)return statusBox(o.id)
 let p=product(id)
 openBox(p.title,`<img class=cover src="${esc(p.img)}" alt=""><b class=pink>${esc(p.format)}</b><p>${esc(p.desc)}</p><p class=note>Akses dibuka setelah Ninaaa memeriksa bukti pembayaran.</p>`+btn('Beli · '+money(p.price),'checkout('+id+')'))
}
function checkout(id){
 let active=state.sales.find(o=>o.p.id===id&&o.status!==2);if(active)return statusBox(active.id)
 let p=product(id)
 openBox('QRIS demo',`<p>${esc(p.title)}</p><h2 class="pink center">${money(p.price)}</h2><div class=qr><strong>DEMO</strong></div><p class=note>Simulasi saja. Jangan transfer uang atau unggah bukti pembayaran asli.</p>
 <form id=buy><label for=email>Email pembeli</label><input id=email class=box type=email placeholder="nama@example.com" required maxlength=100>
 <label for=proof>Bukti simulasi · JPG, PNG, WebP (maks. 2 MB)</label><input id=proof class=box type=file accept="image/png,image/jpeg,image/webp">
 <button class=primary>Kirim untuk verifikasi</button></form>`+btn('Isi data dan bukti contoh','example('+id+')','soft')+'<small>Data demo disimpan hanya di browser ini.</small>')
 document.querySelector('#content .soft').style.cssText='margin:12px auto 0'
 buy.onsubmit=async e=>{
 e.preventDefault();let form=e.target,submit=form.querySelector('button');submit.disabled=true
 try{
 let proofData=proof.files[0]?await imageData(proof.files[0]):form.dataset.sample
 if(!proofData)throw Error('Pilih gambar atau gunakan bukti contoh.')
 if(!form.isConnected||!modal.open)return
 let o={p:{...p},email:email.value.trim(),proof:proofData,status:0,id:Date.now(),date:new Date().toLocaleString('id-ID')}
 state.sales.unshift(o);current=2;persist();statusBox(o.id)
 }catch(err){alert(err.message)}finally{submit.disabled=false}}
}
function example(id){
 email.value=email.value||'demo@example.com';proof.value='';buy.dataset.sample='contoh'
 document.querySelector('#content .soft').textContent='✓ Bukti contoh siap · '+money(product(id).price)
}
async function imageData(file){
 if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>2097152)throw Error('Gunakan JPG, PNG, atau WebP maksimal 2 MB.')
 let url=await new Promise((ok,no)=>{let r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(file)})
 let img=new Image();img.src=url;await img.decode();return url
}
function statusBox(id){
 let o=sale(id),p=o.p
 let body='<p>'+esc(p.title)+' · '+money(p.price)+'</p><small>#'+id+' · '+esc(o.date)+'</small>'
 if(o.status===0)body+='<p class=note>Bukti sudah masuk. Di demo ini kamu bisa beralih ke peran admin untuk memeriksanya.</p>'+btn('Periksa sebagai admin','review('+id+')')
 if(o.status===2)body+='<p>Alasan penolakan: '+esc(o.reason)+'</p>'+(product(p.id)&&state.sales.find(x=>x.p.id===p.id)===o?btn('Kirim ulang bukti','checkout('+p.id+')'):'')
 if(o.status===1){
 let url=product(p.id)?.url||p.url
 body+=valid(url)?`<p>Akses konten sudah dibuka. Pastikan akun Google kamu punya izin melihat file ini.</p><a class=primary href="${esc(url)}" target=_blank rel="noopener noreferrer">Buka Google Drive ↗</a>`:'<p>Konten contoh sudah terbuka. Tautan Google Drive belum dipasang.</p>'+btn('Buka file demo','viewer('+id+')')
 }
 openBox(label[o.status],body+btn('Pembelian Saya','page(2)','plain'))
}
function viewer(id){
 let o=sale(id);if(o?.status!==1)return
 openBox(o.p.title,`<img style="margin-top:16px" src="${esc(o.p.img)}" alt="Karya Ninaaa"><a class=primary href="${esc(o.p.img)}" download="warung-ninaaa-${o.p.id}">Unduh contoh</a>`)
}
function admin(){
 let list=state.sales
 openBox('Admin demo',`<p class=note>Simulasi satu browser. Semua pengunjung demo bisa mencoba peran admin. Gunakan data dan tautan contoh saja.</p><div class=row><b>Penjualan disetujui</b><b class=pink>${money(list.reduce((a,o)=>a+(o.status===1?o.p.price:0),0))}</b></div>`+btn('Kelola konten & link Drive','manage()')+'<h3 style="margin-top:20px">Riwayat pembelian</h3>'+(!list.length?'<p>Belum ada pesanan.</p>':'')+list.map(o=>`<div class=manage><b>${esc(o.p.title)} · ${money(o.p.price)}</b><small>${esc(o.email)} · ${esc(o.date)}</small><div class=row><b class=pink>${label[o.status]}</b>${btn(o.status?'Detail':'Verifikasi','review('+o.id+')','soft')}</div></div>`).join(''))
}
function review(id){
 let o=sale(id)
 openBox('Bukti pembayaran',`<p>${esc(o.p.title)} · ${esc(o.email)}</p><small>#${o.id} · ${esc(o.date)}</small><div class=receipt>${o.proof==='contoh'?'<div class=note>BUKTI CONTOH · QRIS<br><b>Warung Ninaaa · '+money(o.p.price)+'</b><br>Simulasi tanpa transfer</div>':'<img src="'+esc(o.proof)+'" alt="Bukti simulasi">'}</div><p>${label[o.status]} · ${money(o.p.price)}</p>`+(o.status===0?'<label for=reason>Alasan jika ditolak</label><input class=box id=reason maxlength=180 placeholder="Misalnya, nominal tidak sesuai"><div class=row>'+btn('Tolak','decide('+id+',2)','soft')+btn('Setujui','decide('+id+',1)','share')+'</div>':esc(o.reason||''))+btn('Kembali ke admin','admin()','plain'))
}
function decide(id,status){
 let o=sale(id);if(o.status!==0)return
 if(status===2&&!reason.value.trim()){reason.required=true;reason.value='';reason.reportValidity();return}
 o.reason=status===2?reason.value.trim():'';o.status=status;current=2;persist();statusBox(id)
}
function manage(){
 openBox('Kelola konten',btn('+ Tambah konten','editProduct(0)')+state.products.map(p=>`<div class="manage row"><img class=mini src="${esc(p.img)}" alt=""><div><b>${esc(p.title)}</b><small>${money(p.price)} · ${p.url?'Drive':'File demo'}</small></div>${btn('Edit','editProduct('+p.id+')','soft')}</div>`).join('')+btn('Kembali ke admin','admin()','plain'))
}
function editProduct(id){
 let p=product(id)||{}
 openBox(id?'Edit konten':'Tambah konten',`<form id=editForm>
 <label for=titleField>Judul</label><input class=box id=titleField required maxlength=60 value="${esc(p.title||'')}">
 <label for=kind>Jenis dan format</label><input class=box id=kind required maxlength=50 placeholder="Wallpaper · PNG" value="${esc(p.format||'')}">
 <label for=description>Deskripsi</label><textarea class=box required id=description maxlength=500>${esc(p.desc||'')}</textarea>
 <label for=cost>Harga (Rp)</label><input class=box id=cost type=number min=1 max=999999999 required value="${p.price||''}">
 <label for=thumb>Thumbnail · Maks. 2 MB</label><input class=box type=file id=thumb accept="image/jpeg,image/png,image/webp" ${id?'':'required'}>
 <label for=drive>Link Google Drive</label><input class=box type=url id=drive placeholder="https://drive.google.com/..." value="${esc(p.url||'')}">
 <small>Gunakan link contoh saja. Jika kosong, pembeli mendapatkan gambar thumbnail sebagai file demo.</small>
 <button class=primary>Simpan konten</button></form>`+(id?btn('Hapus dari etalase','removeProduct('+id+')','plain'):'')+btn('Batal','manage()','plain'))
 editForm.onsubmit=async e=>{
 e.preventDefault()
 let form=e.target,url=drive.value.trim()
 if(url&&!valid(url))return alert('Gunakan link https dari drive.google.com atau docs.google.com.')
 let next={id:id||Date.now(),title:titleField.value.trim(),price:+cost.value,format:kind.value.trim(),desc:description.value.trim(),url}
 if(!next.title||!next.format||!next.desc)return alert('Lengkapi informasi konten.')
 try{next.img=thumb.files[0]?await imageData(thumb.files[0]):p.img}catch(err){return alert(err.message)}
 if(!form.isConnected||!modal.open)return
 if(id)Object.assign(p,next);else state.products.unshift(next)
 persist();manage()
 }
}
function removeProduct(id){
 openBox('Hapus konten?', '<p>'+esc(product(id).title)+' akan hilang dari etalase. Riwayat pembelian tetap tersimpan.</p>'+btn('Ya, hapus','erase('+id+')')+btn('Batal','manage()','plain'))
}
function erase(id){state.products=state.products.filter(p=>p.id!==id);persist();manage()}
help.onclick=()=>openBox('Panduan warung','<p><b>Etalase</b><br>Pilih konten, klik Beli, lalu gunakan data dan bukti contoh untuk mencoba QRIS.</p><p><b>Admin demo</b><br>Periksa pesanan lalu pilih Setujui atau Tolak. Tautan Drive bisa ditambahkan lewat Kelola konten.</p><p><b>Pembelian Saya</b><br>Buka konten yang disetujui atau kirim ulang bukti jika ditolak.</p><p><b>Dukungan</b><br>Traktir Ninaaa jajanan virtual dan titip pesan.</p><p class=note>Demo ini hanya menyimpan data di browser kamu. Tidak ada transaksi asli atau pemberian izin Drive otomatis.</p>'+btn('Mengerti','modal.close()'))
init()
