// src/utils/tracking.js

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

// 2. Hàm khởi tạo Facebook Pixel
export const initFacebookPixel = (pixelId) => {
  // Tránh nạp trùng lặp nhiều lần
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

// 3. Hàm gọi chung tất cả công cụ theo dõi
export const startTracking = () => {
  initGA4('G-XXXXXXXXXX');         // Thay bằng ID GA4 của bạn
  initFacebookPixel('1234567890'); // Thay bằng Pixel ID của bạn
};
