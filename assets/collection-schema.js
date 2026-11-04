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
        }
      ]
    };
    var s = document.createElement("script");
    s.id = "ldCollectionPage";
    s.type = "application/ld+json";
    s.textContent = JSON.stringify(schema);
    document.head.appendChild(s);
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
