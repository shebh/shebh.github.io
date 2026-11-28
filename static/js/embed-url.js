/**
 * embed-url.js
 * وحدة مشتركة لاستخراج معرّفات فيديو YouTube/Vimeo وبناء روابط embed.
 * تعمل بالمتصفح (window.EmbedUrl) وبـ Node (module.exports) بنفس الملف.
 * لا تحمل أي قيم افتراضية لأي موقع استخدام — كل استدعاء يمرر معاملاته صراحة.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.EmbedUrl = factory();
  }
})(typeof window !== "undefined" ? window : this, function () {
  "use strict";

  function extractYouTubeId(url) {
    if (!url) return null;
    var m = String(url).match(
      /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([A-Za-z0-9_-]{11})/
    );
    return m ? m[1] : null;
  }

  function extractVimeoId(url) {
    if (!url) return null;
    var m = String(url).match(/vimeo\.com\/(\d+)/);
    return m ? m[1] : null;
  }

  function buildYouTubeEmbedUrl(videoId, params) {
    if (!videoId) return null;
    params = params || {};
    var qs = [];
    if (params.rel !== undefined) qs.push("rel=" + params.rel);
    if (params.modestbranding !== undefined) qs.push("modestbranding=" + params.modestbranding);
    if (params.enablejsapi !== undefined) qs.push("enablejsapi=" + params.enablejsapi);
    if (params.autoplay !== undefined) qs.push("autoplay=" + params.autoplay);
    if (params.origin) qs.push("origin=" + encodeURIComponent(params.origin));
    return "https://www.youtube.com/embed/" + videoId + (qs.length ? "?" + qs.join("&") : "");
  }

  function buildVimeoEmbedUrl(videoId, params) {
    if (!videoId) return null;
    params = params || {};
    var qs = [];
    if (params.dnt !== undefined) qs.push("dnt=" + params.dnt);
    if (params.title !== undefined) qs.push("title=" + params.title);
    if (params.byline !== undefined) qs.push("byline=" + params.byline);
    if (params.autoplay !== undefined) qs.push("autoplay=" + params.autoplay);
    return "https://player.vimeo.com/video/" + videoId + (qs.length ? "?" + qs.join("&") : "");
  }

  return {
    extractYouTubeId: extractYouTubeId,
    extractVimeoId: extractVimeoId,
    buildYouTubeEmbedUrl: buildYouTubeEmbedUrl,
    buildVimeoEmbedUrl: buildVimeoEmbedUrl
  };
});
