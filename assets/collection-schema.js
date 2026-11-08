// Injects CollectionPage + ItemList structured data on shop/brand/category pages
// so AI engines and search engines understand the catalog structure.
!function () {
  "use strict";
  var SITE = window.SITE_URL || "https://www.perfumeregistry.com";

  // Reuse the exact same fallback answers for shop JSON-LD and the on-page accordion.
  var STORE_FAQS = [
    ["Are the fragrances on this page 100% authentic?", "Yes. Every bottle at PerfumeRegistry is genuine, sourced from established US fragrance discounters, factory-sealed, and carries a verifiable manufacturer batch code."],
    ["How long does a fragrance last on skin?", "EDT lasts about 3-5 hours, EDP 5-8 hours, and parfum 8-12+ hours. Applying unscented moisturizer first can add 2-3 hours."],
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
        },
        {
          "@type": "FAQPage",
          mainEntity: (function () {
            var brandFaqs = (window.BRAND_FAQS && kind === "brand") ? window.BRAND_FAQS[slug] : null;
            var qs = brandFaqs && brandFaqs.length ? brandFaqs : STORE_FAQS;
            return qs.map(function (f) {
              return { "@type": "Question", name: f[0] || f.q || f.name, acceptedAnswer: { "@type": "Answer", text: f[1] || f.a || f.text } };
            });
          })()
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
    heading.textContent = "Frequently Asked Questions";
    container.appendChild(heading);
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
        var title = kind === "brand" ? ((window.BRAND_HUBS && window.BRAND_HUBS[slug] && window.BRAND_HUBS[slug].name) || slug) : (document.getElementById("shopTitle") ? document.getElementById("shopTitle").textContent : "Shop");
        if (kind === "brand" && window.BRAND_HUBS && !window.BRAND_HUBS[slug]) return r;
        injectCollectionSchema(kind, slug, title, currentProducts(kind, slug));
        renderFaq(kind === "brand" ? "brandFaq" : "shopFaq", kind === "brand" ? window.BRAND_FAQS && window.BRAND_FAQS[slug] : STORE_FAQS);
      } catch (e) {}
      return r;
    };
  }

  function clear() {
    var el = document.getElementById("ldCollectionPage");
    if (el) el.remove();
    var edgeFaq = document.getElementById("ldEdgeBrandFaq");
    if (edgeFaq) edgeFaq.textContent = "";
  }
  var origShow = window.showView;
  if (typeof origShow === "function") {
    window.showView = function (v) {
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
