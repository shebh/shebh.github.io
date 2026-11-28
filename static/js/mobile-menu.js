/* ============================================================
   mobile-menu.js — دوال القائمة المتنقلة الموحّدة (بند #8)
   المصدر: نسخة متطابقة من template, template,
           template, template
   العناصر المطلوبة في الصفحة: #mobMenu, #navHam
   ============================================================ */
window.toggleMob = function toggleMob(){
  var m=document.getElementById('mobMenu'),b=document.getElementById('navHam');
  var open=m.classList.toggle('open');
  b.classList.toggle('open',open);
  b.setAttribute('aria-expanded',open);
  document.body.style.overflow=open?'hidden':'';
};

window.closeMob = function closeMob(){
  document.getElementById('mobMenu').classList.remove('open');
  document.getElementById('navHam').classList.remove('open');
  document.getElementById('navHam').setAttribute('aria-expanded','false');
  document.body.style.overflow='';
};

document.addEventListener('keydown', function(e){ if(e.key==='Escape') closeMob(); });
