// ============================================================
//  public/js/csrf-client.js — CSRF Token Helper للـ Views
//
//  أضف هذا الملف في:  public/js/csrf-client.js
//  ثم في كل EJS view:  <script src="/static/js/csrf-client.js"></script>
//
//  أو انسخ الكود مباشرة داخل <script> في template و template
// ============================================================

// ════════════════════════════════════════════════════════════
//  getCsrf() — يقرأ الـ token من cookie fc_csrf
// ════════════════════════════════════════════════════════════
window.getCsrf = function () {
  var meta = document.querySelector('meta[name="csrf-token"]');
  var fromMeta = meta ? (meta.getAttribute('content') || '') : '';
  if (fromMeta) return fromMeta;
  var match = document.cookie
    .split(";")
    .map(function (c) { return c.trim(); })
    .find(function (c) { return c.startsWith("fc_csrf="); });
  return match ? decodeURIComponent(match.split("=")[1]) : "";
};

window.getCsrfToken = window.getCsrf;

// ════════════════════════════════════════════════════════════
//  fetchApi() — بديل fetch() مع CSRF تلقائي
//  استخدم هذه الدالة بدلاً من fetch() في كل مكان
// ════════════════════════════════════════════════════════════
window.fetchApi = function (url, options) {
  options = options || {};
  options.credentials = "include";  // إرسال cookies دائماً

  // إضافة CSRF header تلقائياً لكل طلب مُعدِّل
  var method = (options.method || "GET").toUpperCase();
  if (["POST", "PUT", "PATCH", "DELETE"].includes(method)) {
    options.headers = options.headers || {};
    options.headers["X-CSRF-Token"] = window.getCsrf();
  }

  return fetch(url, options);
};

// ════════════════════════════════════════════════════════════
//  تحديث الـ token عند انتهاء الجلسة أو الخطأ 403
//  يُجدّد الـ token تلقائياً إذا جاء CSRF_INVALID
// ════════════════════════════════════════════════════════════
window.fetchApiSafe = async function (url, options) {
  var res = await window.fetchApi(url, options);

  // إذا جاء 403 بسبب CSRF → حاول مرة واحدة بعد refresh
  if (res.status === 403) {
    var clone = await res.clone().json().catch(function () { return {}; });
    if (clone.code === "CSRF_INVALID" || clone.code === "CSRF_MISSING") {
      // الـ page refresh يجدّد الـ token (csrfInit يُرسله مع كل response)
      console.warn("[csrf] Token expired — reloading page to refresh.");
      window.location.reload();
      return;
    }
  }

  return res;
};

// ════════════════════════════════════════════════════════════
//  حقن _csrf في كل HTML form عند submit
//  يعمل تلقائياً على كل <form method="post"> في الصفحة
// ════════════════════════════════════════════════════════════
document.addEventListener("DOMContentLoaded", function () {
  document.querySelectorAll("form").forEach(function (form) {
    var method = (form.method || "get").toLowerCase();
    if (method !== "post") return; // GET forms لا تحتاج CSRF

    form.addEventListener("submit", function () {
      // إضافة hidden field إذا لم يكن موجوداً
      if (!form.querySelector("input[name='_csrf']")) {
        var input   = document.createElement("input");
        input.type  = "hidden";
        input.name  = "_csrf";
        input.value = window.getCsrf();
        form.appendChild(input);
      } else {
        // تحديث القيمة إذا كانت موجودة (في حالة تجديد الـ token)
        form.querySelector("input[name='_csrf']").value = window.getCsrf();
      }
    });
  });
});

/*
// ════════════════════════════════════════════════════════════
//  أمثلة استخدام داخل template / template
// ════════════════════════════════════════════════════════════

// ── مثال 1: fetch عادي (استبدل fetch بـ fetchApi) ────────────

// قبل:
fetch('/api/products', {
  method: 'POST',
  credentials: 'include',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(data)
})

// بعد: (سطر واحد فقط يتغير)
fetchApi('/api/products', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(data)
})

// ── مثال 2: HTML Form يدوي ───────────────────────────────────

// قبل:
<form method="post" action="/api/orders/submit">
  <input name="product_id" value="5">
  <button type="submit">اشترِ</button>
</form>

// بعد: (csrf-client.js يضيف الـ field تلقائياً عند submit)
// لا تغيير مطلوب! — csrf-client.js يتولى الأمر

// ── مثال 3: multer form (رفع ملف) ────────────────────────────

var formData = new FormData();
formData.append('receipt', fileInput.files[0]);
formData.append('_csrf', getCsrf()); // ← أضف هذا السطر

fetchApi('/api/orders/submit', {
  method: 'POST',
  // لا تضع Content-Type — المتصفح يضبطه تلقائياً مع boundary
  body: formData
})

// ════════════════════════════════════════════════════════════
//  استخدام csrfToken في EJS مباشرة (بديل للـ cookie)
//  csrfInit يضع الـ token في res.locals.csrfToken تلقائياً
// ════════════════════════════════════════════════════════════

// في أي EJS route handler:
// res.render('app', { csrfToken: res.locals.csrfToken, ... });

// في EJS view:
// <meta name="csrf-token" content="<%= csrfToken %>">

// في JavaScript:
// var csrf = document.querySelector('meta[name="csrf-token"]').content;
*/
