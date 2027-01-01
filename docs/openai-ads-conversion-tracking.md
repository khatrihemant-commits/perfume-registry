# ChatGPT Ads (OpenAI Ads) conversion tracking

PerfumeRegistry tracks the full purchase funnel for OpenAI Ads pixel
`YE9JZrTQJEL9DeuhvnS1tT` ("My first pixel").

## Funnel events

| Store step | Store event | OpenAI event | Event data |
| --- | --- | --- | --- |
| Page view / SPA route view | `page_view` | `page_viewed` | page path, title, `content_type: page` |
| Product page / quick view | `view_item` | `contents_viewed` | product id and name |
| Add to bag | `add_to_cart` | `items_added` | product lines, integer cents, USD |
| Checkout page opens | `begin_checkout` | `checkout_started` | product lines, integer cents, USD |
| Confirmed order | `purchase` / `fireMultiPixelPurchase` | `order_created` | product lines, total in integer cents, USD, `event_id: order_<orderId>` |

Server-rendered product pages read the Product JSON-LD and send
`contents_viewed` on page load, before any click. The later hydration
`view_item` call for the same product is skipped so the view is counted once.

The adapter is `assets/openai-ads.js`. The build step
`scripts/inject-openai-ads.cjs` adds it to every public HTML shell after
`core.js` and before `ecommerce.js`. It is not added to the isolated admin page.

## Consent

The OpenAI Pixel uses the existing cookie choice on the site:

- Before a choice, events wait in a short queue and the SDK is not loaded.
- **Accept All** loads `https://bzrcdn.openai.com/sdk/oaiq.min.js`, calls
  `oaiq("consent", true)`, initializes the pixel, and sends the queued events.
- **Essential only** clears the queue, never loads the SDK, and calls
  `oaiq("consent", false)` if it was already loaded.

## Purchase deduplication

`order_created` uses `event_id` `order_<orderId>` and a first-party storage
marker `pr_openai_order_v1:<orderId>`. PayPal, Stripe, retries, and reloads
therefore send one order event for the same order. This same `event_id` can be
reused later if a server Conversions API event is added.

## Ads Manager setup (one event still needs to be created)

The data source already exists. In Ads Manager, create and link the purchase
conversion so the events count as conversions:

1. Open **Ads Manager > Conversions > Conversion Events**.
2. Create a conversion event named `PerfumeRegistry purchases`.
3. Choose event `order_created` (Purchase), attribution window `30` days.
4. Select the existing Web data source **My first pixel**
   (`YE9JZrTQJEL9DeuhvnS1tT`).
5. In each active campaign, link the new conversion event setting to the
   campaign.
6. Optional check: open **Data Source > three-dot menu > Test**, open the live
   site, and confirm the Event Stream shows `page_viewed` -> `contents_viewed`
   -> `items_added` -> `checkout_started` -> `order_created`.

The browser Pixel needs no API key. A server Conversions API event is not part
of this change because it needs an OpenAI Ads API key stored as a Worker secret.
