// extra.js : (১) বড় নিয়ম/ভুল বক্স (২) অডিওর সাথে ছবি
(()=>{
const css=document.createElement('style');
css.textContent=`textarea[data-k="detail"]{min-height:55vh}
textarea[data-k="mist"]{min-height:40vh}
textarea[data-k="detail"],textarea[data-k="mist"]{font-size:1.1em;line-height:1.8;resize:vertical}
.pair-pic{display:block;width:100%;max-height:70vh;object-fit:contain;margin:8px 0;cursor:zoom-in}`;
document.head.append(css);

const grow=t=>{if(t.scrollHeight>t.clientHeight)t.style.height=t.scrollHeight+4+'px'};
const removePic=u=>{if(sb&&admin&&typeof u==='string')sb.storage.from('files').remove([u.split('/files/')[1]])};

function decorate(){
  // বেশি লেখা হলে বক্স নিজে থেকে লম্বা হবে
  document.querySelectorAll('textarea[data-k="detail"],textarea[data-k="mist"]').forEach(grow);
  // Add/Edit ফর্মে ছবির ঘর
  const f=document.querySelector('#f');
  if(f&&!f.querySelector('[name="pic"]')){
    const old=items.get('res:'+f.dataset.id);
    f.querySelector('[name="file"]').closest('label').insertAdjacentHTML('afterend',
      `<label>ছবি (অডিওর সাথে মেলানোর জন্য)${old?.pic?' : আগের ছবি থাকবে':''}<br><input type="file" name="pic" accept="image/*"></label>`);
  }
  // অডিও প্লেয়ারের উপরে ছবি দেখানো
  document.querySelectorAll('#m audio:not([data-pic])').forEach(a=>{
    a.dataset.pic=1;
    const r=view[0]==='view'?items.get('res:'+view[1]):res().find(x=>x.file===a.getAttribute('src'));
    if(!r?.pic)return;
    const img=document.createElement('img');
    img.className='pair-pic';img.alt=r.title;
    img.src=typeof r.pic==='string'?r.pic:URL.createObjectURL(r.pic);
    img.onclick=()=>window.open(img.src,'_blank');
    a.before(img);
  });
}
new MutationObserver(decorate).observe(document.querySelector('#m'),{childList:true,subtree:true});
document.addEventListener('input',ev=>{if(ev.target.matches('textarea[data-k]'))grow(ev.target)});

// ফর্ম সেভ: ছবি আগে আপলোড, তারপর আগের নিয়মে সেভ
document.addEventListener('submit',async ev=>{
  const f=ev.target;if(f.id!=='f')return;
  ev.preventDefault();ev.stopImmediatePropagation();
  const btn=f.querySelector('button');btn.disabled=true;
  try{
    const o=Object.fromEntries(new FormData(f)),old=items.get('res:'+f.dataset.id)||{};
    const file=o.file,pic=o.pic;delete o.file;delete o.pic;
    const id=old.id||''+Date.now(),r={...old,...o,id,added:old.added||Date.now()};
    if(file&&file.size){r.file=file;r.name=file.name}
    if(pic&&pic.size){
      if(sb&&admin){
        const path=id+'/pic-'+Date.now()+'-'+pic.name.replace(/[^\w.-]/g,'_'),bin=sb.storage.from('files');
        const up=await bin.upload(path,pic);if(up.error)throw up.error;
        r.pic=bin.getPublicUrl(path).data.publicUrl;
        removePic(old.pic);
      }else r.pic=pic;
    }
    r.title=r.title||r.name||'Untitled';
    tx('res:'+id,r);go('view|'+id);
  }catch(x){btn.disabled=false;alertBar('ছবি আপলোড হয়নি: '+x.message)}
},true);

// রিসোর্স মুছলে তার ছবিও মুছবে
document.addEventListener('click',ev=>{
  const t=ev.target.closest('button[data-del^="res:"]');
  if(t?.dataset.sure)removePic(items.get(t.dataset.del)?.pic);
},true);

decorate();
})();
