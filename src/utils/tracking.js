// Define functions to initialize and manage tracking tools such as Google Analytics 4 (GA4) and Facebook Pixel
export const initGA4 = (measurementId) => {
  // Avoid loading the GA4 script multiple times
  if (window.gtag) return;

  const script = document.createElement('script');
  script.src = `https://googletagmanager.com{measurementId}`;
  script.async = true;
  document.head.appendChild(script);

  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }
  window.gtag = gtag;
  gtag('js', new Date());
  gtag('config', measurementId);
  
  console.log('Successfully initialized Google Analytics 4');
};

// Define a function to initialize Facebook Pixel
export const initFacebookPixel = (pixelId) => {
  // Avoid loading the Facebook Pixel script multiple times
  if (window.fbq) return;

  !(function (f, b, e, v, n, t, s) {
    if (f.fbq) return;
    n = f.fbq = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    };
    if (!f._fbq) f._fbq = n;
    n.push = n;
    n.loaded = !0;
    n.version = '2.0';
    n.queue = [];
    t = b.createElement(e);
    t.async = !0;
    t.src = v;
    s = b.getElementsByTagName(e)[0];
    s.parentNode.insertBefore(t, s);
  })(window, document, 'script', 'https://facebook.net');

  window.fbq('init', pixelId);
  window.fbq('track', 'PageView');
  
  console.log('Successfully initialized Facebook');
};

// Define a function to start tracking by initializing both GA4 and Facebook Pixel
export const startTracking = () => {
  initGA4('G-3K3DTF804L');         // Initialize GA4 with your Measurement ID
  // initFacebookPixel('1234567890'); // Initialize Facebook Pixel with your Pixel ID
};
