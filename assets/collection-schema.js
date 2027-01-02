// Injects CollectionPage + ItemList structured data on shop/brand/category pages
// so AI engines and search engines understand the catalog structure.
!function () {
  "use strict";
  var SITE = window.SITE_URL || "https://www.perfumeregistry.com";

  // Reuse the exact same fallback answers for shop JSON-LD and the on-page accordion.
  var STORE_FAQS = [
    ["Are the fragrances on this page authentic?", "Authentic designer fragrances sourced through established US fragrance discounters. Packaging and condition vary by listing. Tester and unboxed items are clearly labeled. We do not perform or claim per-bottle batch-code verification."],
    ["How long does a fragrance last on skin?", "No fixed wear time is promised. Compare the exact fragrance and try a sample where practical; concentration alone cannot establish longevity or projection."],
    ["Do you offer free shipping?", "Free standard US shipping on orders of $50 or more; $7.95 below $50. Handling: 1–2 business days. Transit: 3–5 business days."],
    ["What is the return policy?", "Unopened items can be returned within 30 days of delivery. Customer pays return postage. Contact support@perfumeregistry.com to start a return."]
  ];

  function injectCollectionSchema(kind, slug, title, products) {
    var old = document.getElementById("ldCollectionPage");
    if (old) old.remove();
    // Brand FAQs are useful even when a brand has no products in the current catalog.
    if (kind !== "brand" && (!products || !products.length)) return;
    products = products || [];
    if (kind === "brand" && slug === "mfk") slug = "maison-francis-kurkdjian";
    var path = kind === "brand" ? "/brand/" + slug : slug ? "/shop/" + slug : "/shop";
    var spanish = /^\/es(?:\/|$)/.test(window.location.pathname);
    function localizedPath(path) {
      return spanish && typeof window.englishRouteToSpanish === "function" ? window.englishRouteToSpanish(path) : path;
    }
    var url = SITE + localizedPath(path);
    var prepared=kind==='brand'&&window.BRAND_FAQS&&window.BRAND_FAQS.graphs&&window.BRAND_FAQS.graphs[slug];
    if(prepared){
      function pruneRoutes(v){if(!v||typeof v!=='object')return v;if(['CollectionPage','ItemList','BreadcrumbList'].includes(v['@type']))return undefined;if(Array.isArray(v))return v.map(pruneRoutes).filter(function(x){return x!==undefined;});var out={};Object.keys(v).forEach(function(k){var child=pruneRoutes(v[k]);if(child!==undefined)out[k]=child;});return out;}
      document.querySelectorAll('script[type="application/ld+json"]').forEach(function(el){try{var next=pruneRoutes(JSON.parse(el.textContent));if(next===undefined)el.remove();else el.textContent=JSON.stringify(next);}catch(_){}});
      var graphScript=document.createElement('script');graphScript.id='ldCollectionPage';graphScript.type='application/ld+json';graphScript.textContent=JSON.stringify(prepared[spanish?'es':'en']);document.head.appendChild(graphScript);return;
    }
    var seen = new Set();
    var items = products.filter(function (p) {
      if (!p.slug || seen.has(p.slug)) return false;
      seen.add(p.slug);
      return true;
    }).slice(0, 100).map(function (p, i) {
      // A collection is a list of links, not 100 individual merchant offers.
      // Product/Offer markup belongs to the corresponding product detail page.
      var item = {
        "@type": "ListItem",
        position: i + 1,
        name: typeof window.formatProductName === "function" ? window.formatProductName(p.brand, p.name) :
          (p.name || p.title || p.brand || "Fragrance"),
        url: SITE + localizedPath("/products/" + p.slug)
      };
      // Only real catalog images; never invent a bottle image or use a logo.
      if (typeof p.image === "string") {
        try {
          var image = new URL(p.image);
          if (image.protocol === "https:" || image.protocol === "http:") item.image = image.href;
        } catch (e) {}
      }
      return item;
    });
    var schema = {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "CollectionPage",
          "@id": url + "#collection",
          name: title,
          url: url,
          mainEntity: { "@id": url + "#products" }
        },
        {
          "@type": "ItemList",
          "@id": url + "#products",
          numberOfItems: items.length,
          itemListElement: items
        }
      ]
    };
    var s = document.createElement("script");
    s.id = "ldCollectionPage";
    s.type = "application/ld+json";
    s.textContent = JSON.stringify(schema);
    document.head.appendChild(s);
    // The edge copy is for the initial response; keep only the SPA schema after hydration.
    var edgeFaq = document.getElementById("ldEdgeBrandFaq");
    if (edgeFaq) edgeFaq.textContent = "";
  }

  function currentProducts(kind, slug) {
    if (kind === "brand" && typeof window.brandFilteredList === "function") {
      try { return window.brandFilteredList(slug) || []; } catch (e) { return []; }
    }
    if (typeof window.shopFilteredList === "function") {
      try { return window.shopFilteredList() || []; } catch (e) { return []; }
    }
    return (window.state && window.state.all) || window.ALL_PRODUCTS || [];
  }

  function renderFaq(containerId, faqs) {
    var container = document.getElementById(containerId);
    if (!container) return;
    container.replaceChildren();
    if (!faqs || !faqs.length) return;
    var heading = document.createElement("h2");
    var spanish=/^\/es(?:\/|$)/.test(location.pathname);
    heading.textContent = spanish?"Preguntas frecuentes":"Frequently Asked Questions";
    container.appendChild(heading);
    if(containerId==='brandFaq'){
      document.querySelectorAll('#spanishSeoContent .brand-collection-faq').forEach(function(el){el.remove();});
      function prune(value){if(!value||typeof value!=='object')return value;if(value['@type']==='FAQPage')return undefined;if(Array.isArray(value))return value.map(prune).filter(function(v){return v!==undefined;});var out={};Object.keys(value).forEach(function(k){var v=prune(value[k]);if(v!==undefined)out[k]=v;});return out;}
      document.querySelectorAll('script[type="application/ld+json"]').forEach(function(el){try{var value=JSON.parse(el.textContent),next=prune(value);if(next===undefined)el.remove();else el.textContent=JSON.stringify(next);}catch(_){}});
      var faqSchema=document.createElement('script');faqSchema.id='ldBrandFaq';faqSchema.type='application/ld+json';faqSchema.textContent=JSON.stringify({'@context':'https://schema.org','@type':'FAQPage',inLanguage:spanish?'es':'en',mainEntity:faqs.map(function(pair){return {'@type':'Question',name:pair[0],acceptedAnswer:{'@type':'Answer',text:pair[1]}};})});document.head.appendChild(faqSchema);
      var robots=document.querySelector('meta[name="robots"]');if(robots&&!robots.content.includes('max-image-preview'))robots.content+=',max-image-preview:large';
    }
    faqs.forEach(function (pair) {
      var details = document.createElement("details");
      var summary = document.createElement("summary");
      var answer = document.createElement("p");
      summary.textContent = pair[0];
      answer.textContent = pair[1];
      details.appendChild(summary);
      details.appendChild(answer);
      container.appendChild(details);
    });
    if(containerId==='brandFaq'){var links=document.createElement('p');links.dataset.brandPolicyLinks='';links.innerHTML=spanish?'<a href="/es/preguntas-frecuentes">Preguntas de la tienda</a> · <a href="/es/envios-y-devoluciones">Envíos y devoluciones</a>':'<a href="/faq">Store FAQ</a> · <a href="/shipping-and-returns">Shipping and returns</a>';container.appendChild(links);}
  }

  function wrap(name, kind) {
    var orig = window[name];
    if (typeof orig !== "function") return;
    window[name] = function () {
      var r = orig.apply(this, arguments);
      try {
        var path = typeof window.spanishRouteToEnglish === "function" ? window.spanishRouteToEnglish(window.location.pathname) : window.location.pathname.replace(/^\/es(?=\/|$)/, "");
        var seg = path.split("/").filter(Boolean);
        var slug = kind === "brand" ? seg[1] : (seg[1] || "");
        if(kind==='brand')slug=({'mont-blanc':'montblanc','dolce-and-gabbana':'dolce-gabbana','mfk':'maison-francis-kurkdjian'})[slug]||slug;
        var title = kind === "brand" ? ((window.BRAND_HUBS && window.BRAND_HUBS[slug] && window.BRAND_HUBS[slug].name) || slug) : (document.getElementById("shopTitle") ? document.getElementById("shopTitle").textContent : "Shop");
        if (kind === "brand" && window.BRAND_HUBS && !window.BRAND_HUBS[slug]) return r;
        injectCollectionSchema(kind, slug, title, currentProducts(kind, slug));
        if(kind==='brand'){document.querySelectorAll('[data-brand-catalog-snapshot]').forEach(function(el){el.remove();});var snapshot=window.BRAND_FAQS&&window.BRAND_FAQS.snapshots&&window.BRAND_FAQS.snapshots[slug],faqContainer=document.getElementById('brandFaq');if(snapshot&&faqContainer)faqContainer.insertAdjacentHTML('beforebegin',snapshot[/^\/es(?:\/|$)/.test(location.pathname)?'es':'en']);}
        renderFaq(kind === "brand" ? "brandFaq" : "shopFaq", kind === "brand" ? window.BRAND_FAQS && ((/^\/es(?:\/|$)/.test(location.pathname)&&window.BRAND_FAQS.spanish)?window.BRAND_FAQS.spanish[slug]:window.BRAND_FAQS[slug]) : STORE_FAQS);
      } catch (e) {}
      return r;
    };
  }

  function clear() {
    document.querySelectorAll('[data-brand-catalog-snapshot]').forEach(function(el){el.remove();});
    var brandFaq=document.getElementById('ldBrandFaq');if(brandFaq)brandFaq.remove();
    var el = document.getElementById("ldCollectionPage");
    if (el) el.remove();
    var edgeFaq = document.getElementById("ldEdgeBrandFaq");
    if (edgeFaq) edgeFaq.textContent = "";
  }
  var origShow = window.showView;
  if (typeof origShow === "function") {
    window.showView = function (v) {
      if(v!=="brand"){var brandFaq=document.getElementById("ldBrandFaq");if(brandFaq)brandFaq.remove();}
      if (v !== "shop" && v !== "brand") clear();
      else if (v !== "brand") {
        var edgeFaq = document.getElementById("ldEdgeBrandFaq");
        if (edgeFaq) edgeFaq.textContent = "";
      }
      return origShow.apply(this, arguments);
    };
  }

  wrap("renderShop", "shop");
  wrap("renderBrandHub", "brand");
  window.injectCollectionSchema = injectCollectionSchema;
}();
