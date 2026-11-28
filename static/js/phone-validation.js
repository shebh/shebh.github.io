/* ════════════════════════════════════════════════════════════
   PHONE VALIDATION — مصدر موحّد وحيد
   يحل محل النسخ المكررة في: template و template
   (تم توحيدها ضمن بند #6 من خطة التوحيد)
   جميع الدوال معرّفة على window لأن HTML يستدعيها من النطاق العام
════════════════════════════════════════════════════════════ */

var _PHONE_RE = /^\+[0-9]{9,15}$/;

window.phoneBlockLetters = function phoneBlockLetters(e){
  if(e.ctrlKey || e.metaKey) return;
  if(e.key === '+'){
    var el = document.getElementById('cf-phone');
    if(el && el.selectionStart === 0) return;
    e.preventDefault(); return;
  }
  var nav = ['Backspace','Delete','Tab','Enter','Escape',
             'Home','End','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'];
  if(!/^[0-9]$/.test(e.key) && !nav.includes(e.key)) e.preventDefault();
}

window.phoneFormatInput = function phoneFormatInput(inp){
  var v = inp.value;

  v = v.replace(/[^+0-9]/g, '');

  if(v === '0'){
    v = '+';
  } else if(v.startsWith('00')){
    v = '+' + v.slice(2);
  } else if(v.charAt(0) === '0'){
    v = '+' + v.slice(1);
  } else if(v && v.charAt(0) !== '+' && /^[0-9]/.test(v)){
    v = '+' + v;
  }

  v = v.replace(/(?!^)\+/g, '');
  if(v.length > 17) v = v.slice(0, 17);
  inp.value = v;

  var errDiv = document.getElementById('phone-error');
  if(errDiv && v && v !== '+') errDiv.style.display = 'none';

  if(v && _PHONE_RE.test(v)){
    inp.style.borderColor = 'var(--green,#22c55e)';
    inp.style.boxShadow   = '0 0 0 3px rgba(34,197,94,.12)';
  } else if(v.length > 4){
    inp.style.borderColor = 'var(--red,#ef4444)';
    inp.style.boxShadow   = '0 0 0 3px rgba(239,68,68,.1)';
  } else {
    inp.style.borderColor = '';
    inp.style.boxShadow   = '';
  }
}

window.phonePasteClean = function phonePasteClean(inp, e){
  e.preventDefault();
  var raw    = (e.clipboardData || window.clipboardData).getData('text') || '';
  var digits = raw.replace(/[^0-9]/g, '');
  if(!digits) return;
  if(digits.startsWith('00'))     digits = digits.slice(2);
  else if(digits.startsWith('0')) digits = digits.slice(1);
  inp.value = '+' + digits;
  phoneFormatInput(inp);
}

window.phoneValidateOnSubmit = function phoneValidateOnSubmit(){
  var inp    = document.getElementById('cf-phone');
  var errDiv = document.getElementById('phone-error');
  if(!inp) return true;
  var val = inp.value.trim();
  if(!val || !_PHONE_RE.test(val)){
    if(errDiv) errDiv.style.display = 'block';
    inp.style.borderColor = '#ef4444';
    inp.style.boxShadow   = '0 0 0 3px rgba(239,68,68,.15)';
    inp.focus();
    return false;
  }
  if(errDiv) errDiv.style.display = 'none';
  inp.style.borderColor = 'var(--green,#22c55e)';
  inp.style.boxShadow   = '0 0 0 3px rgba(34,197,94,.12)';
  return true;
}

window.phoneReset = function phoneReset(){
  var inp    = document.getElementById('cf-phone');
  var errDiv = document.getElementById('phone-error');
  if(inp){ inp.value = ''; inp.style.borderColor = ''; inp.style.boxShadow = ''; }
  if(errDiv) errDiv.style.display = 'none';
}
