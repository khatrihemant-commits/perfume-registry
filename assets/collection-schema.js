// Injects CollectionPage + ItemList structured data on shop/brand/category pages
// so AI engines and search engines understand the catalog structure.
!function () {
  "use strict";
  var SITE = window.SITE_URL || "https://www.perfumeregistry.com";

  function injectCollectionSchema(kind, slug, title, products) {
    var old = document.getElementById("ldCollectionPage");
    if (old) old.remove();
    if (!products || !products.length) return;
    var path = kind === "brand" ? "/brand/" + slug : slug ? "/shop/" + slug : "/shop";
    var url = SITE + path;
    var items = products.slice(0, 100).map(function (p, i) {
      return {
        "@type": "ListItem",
        position: i + 1,
        item: {
          "@type": "Product",
          name: (p.brand ? p.brand + " " : "") + (p.name || ""),
          url: SITE + "/products/" + (p.slug || p.id),
          offers: { "@type": "Offer", priceCurrency: "USD", price: Number(p.price || 0).toFixed(2), availability: "https://schema.org/InStock" }
        }
      };
    });
    var schema = {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "CollectionPage",
          "@id": url + "#collection",
          name: title,
          url: url,
          mainEntity: { "@type": "ItemList", numberOfItems: products.length, itemListElement: items }
        },
        {
          "@type": "ItemList",
          numberOfItems: products.length,
          itemListElement: items
        },
        {
          "@type": "FAQPage",
          mainEntity: (function () {
            var brandFaqs = (window.BRAND_FAQS && kind === "brand") ? window.BRAND_FAQS[slug] : null;
            var norm = function (f) { return Array.isArray(f) ? { q: f[0], a: f[1] } : f; };
            var qs = brandFaqs && brandFaqs.length ? brandFaqs.map(norm) : [
              { q: "Are the fragrances on this page 100% authentic?", a: "Yes. Every bottle at PerfumeRegistry is genuine, sourced from authorized distributors, factory-sealed, and carries a verifiable manufacturer batch code." },
              { q: "How long does a fragrance last on skin?", a: "EDT lasts about 3-5 hours, EDP 5-8 hours, and parfum 8-12+ hours. Applying unscented moisturizer first can add 2-3 hours." },
              { q: "Do you offer free shipping?", a: "Yes — free US standard shipping on orders over $50; a flat $7.95 applies under $50." },
              { q: "What is the return policy?", a: "30-day money-back guarantee on every order. Contact support@perfumeregistry.com for a refund or exchange." }
            ];
            return qs.map(function (f) {
              return { "@type": "Question", name: f.q || f.name, acceptedAnswer: { "@type": "Answer", text: f.a || f.text } };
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
    // Visible FAQ accordion for humans (schema above covers AI) — brand pages use BRAND_FAQS
    if (kind === "brand") {
      var faqs = ((window.BRAND_FAQS && window.BRAND_FAQS[slug]) || []).map(function (f) { return Array.isArray(f) ? { q: f[0], a: f[1] } : f; });
      if (faqs.length) {
        var oldFaq = document.getElementById("brandFaqSection");
        if (oldFaq) oldFaq.remove();
        var sec = document.createElement("section");
        sec.id = "brandFaqSection";
        sec.style.cssText = "max-width:820px;margin:40px auto;padding:0 20px;";
        sec.innerHTML = '<h2 style="font-size:1.5em;margin-bottom:16px;">Frequently Asked Questions</h2>' + faqs.map(function (f) {
          return '<details style="margin-bottom:10px;padding:12px 16px;background:#faf6ee;border-radius:8px;"><summary style="font-weight:700;cursor:pointer;">' + f.q + "</summary><p style=\"margin:8px 0 0;line-height:1.7;color:#444;\">" + f.a + "</p></details>";
        }).join("");
        var main = document.querySelector("main") || document.body;
        main.appendChild(sec);
      }
    }
  }

  function currentProducts() {
    if (typeof window.shopFilteredList === "function") {
      try { return window.shopFilteredList() || []; } catch (e) { return []; }
    }
    return (window.state && window.state.all) || window.ALL_PRODUCTS || [];
  }

  function wrap(name, kind) {
    var orig = window[name];
    if (typeof orig !== "function") return;
    window[name] = function () {
      var r = orig.apply(this, arguments);
      try {
        var path = window.location.pathname.replace(/^\/es(?=\/|$)/, "");
        var seg = path.split("/").filter(Boolean);
        var slug = kind === "brand" ? seg[1] : (seg[1] || "");
        var title = document.getElementById("shopTitle") ? document.getElementById("shopTitle").textContent : (kind === "brand" ? seg[1] : "Shop");
        injectCollectionSchema(kind, slug, title, currentProducts());
      } catch (e) {}
      return r;
    };
  }

  function clear() {
    var el = document.getElementById("ldCollectionPage");
    if (el) el.remove();
  }
  var origShow = window.showView;
  if (typeof origShow === "function") {
    window.showView = function (v) {
      if (v !== "shop" && v !== "brand") clear();
      return origShow.apply(this, arguments);
    };
  }

  wrap("renderShop", "shop");
  wrap("renderBrandHub", "brand");
  window.injectCollectionSchema = injectCollectionSchema;
}();
