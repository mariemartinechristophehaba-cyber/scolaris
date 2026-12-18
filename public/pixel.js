/* Pixel Meta (Facebook) : mesure les visites et les inscriptions venues des publicités. */
(function () {
  var ID = '1722200165937806';
  if (!ID) return;
  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
  fbq('init', ID);
  fbq('track', 'PageView');
  var dernier = location.pathname;
  function vue() { if (location.pathname !== dernier) { dernier = location.pathname; fbq('track', 'PageView'); } }
  ['pushState', 'replaceState'].forEach(function (m) { var o = history[m]; history[m] = function () { var r = o.apply(this, arguments); vue(); return r; }; });
  addEventListener('popstate', vue);
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[href*="wa.me"]');
    if (a) fbq('track', 'Contact');
  }, true);
})();
