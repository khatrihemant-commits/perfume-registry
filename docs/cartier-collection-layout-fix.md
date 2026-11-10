# Cartier collection styling fix

## Cause and scope
The English initial-HTML brand links were joined by middle-dot separators and appended outside the constrained page wrapper, without the existing discovery component's layout classes. Global link resets made this appear as a dense plain-text paragraph. Loading the stylesheet alone could not turn that markup into cards. Spanish also used an unstyled list and unspaced FAQ headings. No claims are made about the exact deployed screenshot's cache state.

## Changes
- English brand discovery now uses semantic list items inside the existing responsive `catalog-discovery` component instead of separator-joined text. This fixes the same fallback markup for other English brand pages too.
- Spanish Cartier uses that same discovery grid and semantic native FAQ details/summary controls.
- Shared editorial/FAQ styles constrain line lengths, supply heading/prose spacing, borders, padding and mobile-friendly controls. Both SSR and client-rendered Cartier heroes use the same editorial wrapper.
- The initial English list remains usable without JavaScript; CSS hides it only when real interactive brand product cards exist, avoiding a second repeated catalog below the cards.
- Versioned shared shell stylesheet URLs use `collection-layout-2` to avoid reusing the previous cached stylesheet URL. CSS still lives in the existing shared `assets/app.css`, not a separate missing asset.
- Real mobile checks also found shared header controls overflowing due to the logo minimum width. Mobile header now wraps and constrains the logo without hiding controls.

## Validation
- Production build passed. Merchant schema: zero errors; existing 927 supplier warnings unchanged.
- Full suite: **218/218 pass**. New regression covers actual stylesheet delivery/content type/version, list markup, CSS grid styling in both editions, editorial wrappers and five native FAQ controls.
- Actual headless Chromium tested against the local production Worker with built assets at 390px and 1440px, English and Spanish, JavaScript enabled and disabled: eight combinations. All loaded the stylesheet and had no document horizontal overflow. Without JavaScript, all 21 linked entries render in a one-column mobile / three-column desktop grid. With JavaScript, product cards populate and the redundant initial link list is hidden.
- Browser requests were intercepted to the local Worker; third-party fonts, analytics and images were not fetched. This is genuine browser layout validation, not a live production or external-asset availability test.
- Browser logs and screenshots are workspace artifacts outside the repository: `/home/user/cartier-layout-results.json`, `/home/user/cartier-layout-check.log`, and `/home/user/cartier-{english,spanish}-{390,1440}.png`. Browser dependencies are outside the repo too; no binaries added to Git.
- Unrelated generated feed/sitemap/Spanish product-record churn restored after validation; retained only the Cartier Spanish records that changed for this layout.

Changes are not deployed by this work. After merge and deployment, check both public Cartier URLs at mobile and desktop widths, confirm the versioned CSS request returns CSS rather than an HTML fallback, and verify no separator-joined catalog text appears below the product grid.
