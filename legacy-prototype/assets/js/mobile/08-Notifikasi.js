(function(){var cur='all',tabs=document.querySelectorAll('.nt .pill'),items=document.querySelectorAll('.ni'),
names={all:'Semua notifikasi',bayar:'Pembayaran',garansi:'Garansi & Ulasan',cs:'Balasan CS'};
function count(){tabs.forEach(function(t){var k=t.dataset.t,n=0;items.forEach(function(i){if((k==='all'||i.dataset.k===k)&&i.classList.contains('un'))n++});var em=t.querySelector('em');em.textContent=n;em.style.display=n?'':'none'})}
function show(k){cur=k;tabs.forEach(function(t){t.classList.toggle('on',t.dataset.t===k);t.setAttribute('aria-selected',t.dataset.t===k)});
var shown=0,grps={};items.forEach(function(i){var ok=k==='all'||i.dataset.k===k;i.hidden=!ok;if(ok){shown++;grps[i.dataset.grp]=1}});
document.querySelectorAll('.gh').forEach(function(g){g.hidden=!(k==='all'&&grps[g.dataset.grp])});
var h=document.getElementById('nh');h.hidden=k==='all';h.textContent=names[k]+' · '+shown+' notifikasi';
document.getElementById('em').hidden=shown>0;document.getElementById('nl').scrollTop=0}
document.querySelector('.nt').addEventListener('click',function(e){var b=e.target.closest('.pill');if(b)show(b.dataset.t)});
document.getElementById('rd').addEventListener('click',function(){items.forEach(function(i){i.classList.remove('un')});count()});
count();show('all')})()
