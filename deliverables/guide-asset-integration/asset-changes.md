# Exact additive asset changes

Applied only to isolated guide-only test fixtures; nothing deployed.

- 66 new HTML assets (33 per language).
- One extended English manifest, retaining every old slug, order and other field value.
- 59 existing Spanish shards extended with 66 keys for 33 record values. Every existing key/value was compared unchanged.
- No sitemap, hub, route-map source, Worker or cache-header changes. The existing 25,004 sitemap inventory is not expanded by this step.

## New HTML and manifest files

| Path | Operation | SHA-256 after |
|---|---|---|
| `guide-content/lattafa-yara-scent-profile-and-authenticity-guide.html` | add | `0c6b75754458784653e6353b4505dd5e0d59feae1f22dd0dbc89c2933e3f5f9f` |
| `guide-content-es/lattafa-yara-scent-profile-and-authenticity-guide.html` | add | `c9591eff21cb16e58b729c402394a1dffb52fa516dbf45f0afbcc97b47a4469d` |
| `guide-content/lancome-la-vie-est-belle-notes-longevity-and-buying-guide.html` | add | `b33eba481b888bdbf0d95fa2e3f1b9115603de42b1e15559bed01162d3ccebc3` |
| `guide-content-es/lancome-la-vie-est-belle-notes-longevity-and-buying-guide.html` | add | `aeaef1bdc2759208fc9869df6a25e07ad005d686ff2af4f229705d6b625d93d1` |
| `guide-content/billie-eilish-perfumes-scent-profiles-and-season-guide.html` | add | `afa61edd3f7415a8ea01358d802f05d314c81237a8240032ea3f6e0ebf040031` |
| `guide-content-es/billie-eilish-perfumes-scent-profiles-and-season-guide.html` | add | `69a2f540bd0266cf8131a745f04318b479b11f338422c81bb8ea45f3109b8b16` |
| `guide-content/xerjoff-erba-pura-notes-projection-and-authenticity-guide.html` | add | `1e786c470308273b381acbb34da25e27cd3afbddeb2ad112d53df7cac751e84f` |
| `guide-content-es/xerjoff-erba-pura-notes-projection-and-authenticity-guide.html` | add | `b9ea2c2062f6688348b7f2fa44c9a5e13a24471ed4ab19ddc6faeda1c4edefd3` |
| `guide-content/mfk-baccarat-rouge-540-and-grand-soir-buying-guide.html` | add | `6c83e2f66e5c17122bc614c5007f13643184b955ee2e1426617aff10a7df0843` |
| `guide-content-es/mfk-baccarat-rouge-540-and-grand-soir-buying-guide.html` | add | `b6eb6187a341b63148c0226c3326ec3e1daa60fd086d1e37bc82072be51d4b22` |
| `guide-content/ysl-libre-and-ysl-myslf-scent-and-occasion-guide.html` | add | `29b269c7aacd9ea07aed3cdf37daaac054bd1a2c50d87f3e33aeb47201415820` |
| `guide-content-es/ysl-libre-and-ysl-myslf-scent-and-occasion-guide.html` | add | `ade9c3a5fb7703ad1d99294061be6e23e113867b203cab9bab864205d5676f02` |
| `guide-content/prada-paradoxe-and-prada-fragrances-buying-guide.html` | add | `4a6c42ade003e979c794ebef54c16df43c7ab3d753bd7f6fa77ece82072d62b8` |
| `guide-content-es/prada-paradoxe-and-prada-fragrances-buying-guide.html` | add | `cf08bcebf5f941b4d2519b77576e3c63955e15721aaf103076555814e6f8aaec` |
| `guide-content/bharara-king-and-mandarin-sky-scent-and-performance-guide.html` | add | `bf5d0ae2099f6c05b5f4d2c12a9f37c4282660076853e4b9ddc18e31370d9455` |
| `guide-content-es/bharara-king-and-mandarin-sky-scent-and-performance-guide.html` | add | `25639139d685fdb357be3b6913c07096671ea0a325a859527fcf797d76801089` |
| `guide-content/stronger-with-you-intensely-and-bottle-sizes-guide.html` | add | `c3b26397b3647aa4f5b478b0a96b4fb4a7d6c6833407c39a29c8e7d7ada70fa1` |
| `guide-content-es/stronger-with-you-intensely-and-bottle-sizes-guide.html` | add | `3c0d04aef9472a65b7d0fc8f3920cda4ba667791ad39d9f309187bd14069cc91` |
| `guide-content/scandal-and-la-bomba-carolina-herrera-notes-and-guide.html` | add | `51112cbae7108fcc5278bb99b4981c80aa017179268ac7faa830238ffa43d53f` |
| `guide-content-es/scandal-and-la-bomba-carolina-herrera-notes-and-guide.html` | add | `d7d8030c64b68966a4655b69b40343b7d6ddb621498a4b3553125e9724990545` |
| `guide-content/paris-hilton-and-celebrity-perfumes-wear-guide.html` | add | `7545bce889f3290282f7eef1da79aea4637d322c0a1ced0c5c7a9f0dc36f9d48` |
| `guide-content-es/paris-hilton-and-celebrity-perfumes-wear-guide.html` | add | `d75e7292874d7ef94bc4f397f0ae6a7a8cd524d5f2db16cda76231f905c33675` |
| `guide-content/victoria-secret-bombshell-and-body-mists-guide.html` | add | `e3f042c2fbf1f7697ee468a2fefb82c2e34f71aff039b0ea9bff34e0756c0fe4` |
| `guide-content-es/victoria-secret-bombshell-and-body-mists-guide.html` | add | `91653a6610be56ab7c9d1fd7d09f4958d7f998ab3a5df415346d4c9be61dfc09` |
| `guide-content/good-girl-carolina-herrera-versions-and-sizes-guide.html` | add | `c00900bafbd213e50c67798f8d6ace4fb0d94d9075072fd8a8b0409b84c500b1` |
| `guide-content-es/good-girl-carolina-herrera-versions-and-sizes-guide.html` | add | `a92e6515443416c7dab114d7555a6609007ff9ba80e9d089982f6b112109fb6f` |
| `guide-content/dior-homme-and-miss-dior-notes-and-wear-guide.html` | add | `364a4a44ac7d07d333f51ad90318d534f313507a0a35ace93a1644f1b25bfdd7` |
| `guide-content-es/dior-homme-and-miss-dior-notes-and-wear-guide.html` | add | `08a1a34d79b85128195a1b874070cb7d29ac2eca98f958bd1330adf1a6db53da` |
| `guide-content/burberry-her-and-burberry-goddess-scent-guide.html` | add | `b5cdbdd173c2d6f731acca3d222e1745b42039223014f301bf21479ce472e942` |
| `guide-content-es/burberry-her-and-burberry-goddess-scent-guide.html` | add | `5202aee241042390f42f4e0bc74f901c698400e53a06d1a812dc64d032074f2e` |
| `guide-content/invictus-and-1-million-night-elixir-wear-guide.html` | add | `42b1fdfa3797d9958edcd907417af1ed631c56e740b413564660daf67607a275` |
| `guide-content-es/invictus-and-1-million-night-elixir-wear-guide.html` | add | `797855c4e1125280e5a71a2c107d4d7e92c6c42053c3ddcf668f71df2e545e2e` |
| `guide-content/acqua-di-gio-and-armani-code-travel-sizes-guide.html` | add | `ee0786369a62484a5239de68bb6c9b23c6c262dacd1e31620129333317b387de` |
| `guide-content-es/acqua-di-gio-and-armani-code-travel-sizes-guide.html` | add | `bec36bf736bb015552edd3aa0e3ef9a913ea0dd62c1abf770e42e8ca6492b3e0` |
| `guide-content/jovan-musk-and-classic-musk-scents-guide.html` | add | `28a840546267d012351b1232e4b37bc9464a7e52d605976b6cc55b994c8d0bc9` |
| `guide-content-es/jovan-musk-and-classic-musk-scents-guide.html` | add | `094eb64658740129e66d7d083f1d271b7a1eb32417a85b93f60315b2893630f8` |
| `guide-content/elizabeth-taylor-and-vintage-floral-perfumes-guide.html` | add | `b4f3058a0ae19ef72a36b05b79c234c9d52bd48dc3e907acaad07997de049ed9` |
| `guide-content-es/elizabeth-taylor-and-vintage-floral-perfumes-guide.html` | add | `dd88f625cac56f6910cd67443089a7f087f6bb66aaf73742a64b44e76b190dc6` |
| `guide-content/kenneth-cole-reaction-and-casual-body-sprays-guide.html` | add | `1446fbed8db4d36f75d3a5c364a194c4b53796f3595dd868bd871a503c05a2ff` |
| `guide-content-es/kenneth-cole-reaction-and-casual-body-sprays-guide.html` | add | `15e1bb61431a7b122e7d273c4c98956500797858d91d3b86bf7a3da41b832524` |
| `guide-content/cartier-and-hermes-luxury-scent-profiles-guide.html` | add | `63bb52d91e16b82aa1e244f84c5590e57be6c5d4abddb819bbc768977024f7ef` |
| `guide-content-es/cartier-and-hermes-luxury-scent-profiles-guide.html` | add | `b924b2159e61ed124885efa3d4bd2b89dd1708616eae9daf1fefb5392158c700` |
| `guide-content/ralph-lauren-and-polo-red-sizes-and-guide.html` | add | `0e96280e49217b2ff087034617cff233021ee6bfa1f6289eaec53501e68dd9a2` |
| `guide-content-es/ralph-lauren-and-polo-red-sizes-and-guide.html` | add | `5b07e491be41777db058cecaebd34cd35e958092857ffdee3e7eb319f819b335` |
| `guide-content/gucci-flora-and-gucci-scents-wear-guide.html` | add | `3b375528ac336ea790ec4ccf83718fb03a3dedde0bb400f38b00fc85f12b0af1` |
| `guide-content-es/gucci-flora-and-gucci-scents-wear-guide.html` | add | `5a7930c12116a88be66520fae4f1e05f4b82fb2b7f0d984eec331db3fd2bc809` |
| `guide-content/dolce-gabbana-light-blue-and-84-oz-sizes-guide.html` | add | `19ba8a642cef334c3af4235165de6010658e557d7ed63c78945b029baf33795b` |
| `guide-content-es/dolce-gabbana-light-blue-and-84-oz-sizes-guide.html` | add | `fb22cb3ef362f2282e3e1190d11bd9431948d953e9706355179c8664d0396ffa` |
| `guide-content/spicebomb-night-vision-and-evening-wear-guide.html` | add | `e97c74f0243ad6d535c4e75cac63f588137e6bb6aa0e56626453d626de1d1a1a` |
| `guide-content-es/spicebomb-night-vision-and-evening-wear-guide.html` | add | `e40e6a9ce75fd2889df3dd9b5741c873ee2658bf7fade42e0b3ee3f111990ffe` |
| `guide-content/boss-bottled-night-and-hugo-boss-20ml-guide.html` | add | `e09544f0ee921855c73420c15d22f57fd8f06edf8106e47cd6f66213b0dea358` |
| `guide-content-es/boss-bottled-night-and-hugo-boss-20ml-guide.html` | add | `cbfe4e88834a4a4d418f2d92da8853144d6645c424ad119e6799dd65cdc9521c` |
| `guide-content/ramz-lattafa-and-qaed-al-fursan-profile-guide.html` | add | `b91563ac911a27858f330a9d172c71d089bf2e082b39e9aa0bf0c68453284e79` |
| `guide-content-es/ramz-lattafa-and-qaed-al-fursan-profile-guide.html` | add | `c89f74ffc0fafb16bc1f9cb3d687fad85ad2f994ea8bac10ca4237f6267809df` |
| `guide-content/game-of-spades-and-niche-inspired-scents-guide.html` | add | `ff3f56684677bc624313fee1a4c41b2576cb1857879de7b5a8e2bed8fbac2f3d` |
| `guide-content-es/game-of-spades-and-niche-inspired-scents-guide.html` | add | `0be535c8fdf28b216655abfbdd3e555e1ee032830a9066fc445ae064fd9ca564` |
| `guide-content/ariana-grande-and-sweet-gourmand-perfumes-guide.html` | add | `534639edac4d3bb5f645eedd1e043c156136b4c4bb4402bdb65337e0ea96278f` |
| `guide-content-es/ariana-grande-and-sweet-gourmand-perfumes-guide.html` | add | `43df6812f751154029016a5f4fd72640de55130e331e72e61e5470188e91b2b7` |
| `guide-content/tory-burch-and-coach-love-sizes-and-guide.html` | add | `e4250ab1e03b0ac23a0ee18d464ceb332748360c57608167bab0223ea4ebe8f8` |
| `guide-content-es/tory-burch-and-coach-love-sizes-and-guide.html` | add | `63ec28c225782713f19c21a91e5381d4c85499e90c180f4fa513a12c89053054` |
| `guide-content/nautica-blue-and-everyday-fresh-colognes-guide.html` | add | `17023016e280315ff5db18a28f99e66d460d8390ec0ac3ee9c80165554628708` |
| `guide-content-es/nautica-blue-and-everyday-fresh-colognes-guide.html` | add | `0cfa54c948ae556f1fe7cf0455d5db1d24464ba98cb05585d4880333d1b09b65` |
| `guide-content/angel-mugler-25ml-and-amber-patchouli-guide.html` | add | `f06a4f953ad1ec20c0dce93b5a74cce9d19c59dc3e0017f0796cbe628b1b4c32` |
| `guide-content-es/angel-mugler-25ml-and-amber-patchouli-guide.html` | add | `dcd377c987616317f194580a2c47d3b184d9a4ed20e6c32746ab1a73b0c5debf` |
| `guide-content/night-de-paris-and-affordable-evening-scents-guide.html` | add | `190bb6859db3c4d4cf96ce3d71666d7c8ad7187385a820a1589c30c2f2925ecb` |
| `guide-content-es/night-de-paris-and-affordable-evening-scents-guide.html` | add | `1b1aada1e40c96f7ce9a17e09abef27e57f87d062d5c9dd99de50f06ff8246a8` |
| `assets/guide-manifest.json` | extend manifest | `cbb8d0ad2119a2b666c539130a5032e444b44cbebd0d17aaf605829e99a0c405` |

## Localized shard additions

The complete added values and expected hashes are in `spanish-shard-additions.json`. Existing localized records are not retranslated or regenerated.

| Shard | Added keys |
|---|---|
| `assets/spanish-seo/12.json` | `/guias/guia-lancome-la-vie-est-belle-notas-fijacion-y-eleccion` |
| `assets/spanish-seo/13.json` | `/guides/mfk-baccarat-rouge-540-and-grand-soir-buying-guide`<br>`/guides/good-girl-carolina-herrera-versions-and-sizes-guide` |
| `assets/spanish-seo/14.json` | `/guides/angel-mugler-25ml-and-amber-patchouli-guide` |
| `assets/spanish-seo/16.json` | `/guides/bharara-king-and-mandarin-sky-scent-and-performance-guide` |
| `assets/spanish-seo/20.json` | `/guides/victoria-secret-bombshell-and-body-mists-guide` |
| `assets/spanish-seo/26.json` | `/guias/guia-xerjoff-erba-pura-notas-proyeccion-y-autenticidad`<br>`/guides/invictus-and-1-million-night-elixir-wear-guide` |
| `assets/spanish-seo/29.json` | `/guides/ysl-libre-and-ysl-myslf-scent-and-occasion-guide` |
| `assets/spanish-seo/33.json` | `/guias/guia-cartier-y-hermes-perfiles-de-lujo-y-uso` |
| `assets/spanish-seo/37.json` | `/guides/ramz-lattafa-and-qaed-al-fursan-profile-guide`<br>`/guias/guia-tory-burch-y-coach-love-notas-y-tamanos` |
| `assets/spanish-seo/39.json` | `/guias/guia-scandal-y-la-bomba-carolina-herrera-notas-y-uso` |
| `assets/spanish-seo/40.json` | `/guias/guia-mfk-baccarat-rouge-540-y-grand-soir-como-elegir`<br>`/guides/cartier-and-hermes-luxury-scent-profiles-guide` |
| `assets/spanish-seo/49.json` | `/guides/dolce-gabbana-light-blue-and-84-oz-sizes-guide` |
| `assets/spanish-seo/50.json` | `/guides/boss-bottled-night-and-hugo-boss-20ml-guide` |
| `assets/spanish-seo/51.json` | `/guias/guia-invictus-y-1-million-night-elixir-notas-y-uso` |
| `assets/spanish-seo/61.json` | `/guias/guia-lattafa-yara-notas-duracion-y-como-verificar` |
| `assets/spanish-seo/63.json` | `/guides/ralph-lauren-and-polo-red-sizes-and-guide` |
| `assets/spanish-seo/65.json` | `/guides/xerjoff-erba-pura-notes-projection-and-authenticity-guide` |
| `assets/spanish-seo/73.json` | `/guides/billie-eilish-perfumes-scent-profiles-and-season-guide` |
| `assets/spanish-seo/81.json` | `/guides/tory-burch-and-coach-love-sizes-and-guide` |
| `assets/spanish-seo/89.json` | `/guias/guia-ariana-grande-y-perfumes-dulces-gourmand` |
| `assets/spanish-seo/93.json` | `/guides/elizabeth-taylor-and-vintage-floral-perfumes-guide`<br>`/guides/nautica-blue-and-everyday-fresh-colognes-guide` |
| `assets/spanish-seo/05.json` | `/guides/lattafa-yara-scent-profile-and-authenticity-guide` |
| `assets/spanish-seo/de.json` | `/guides/lancome-la-vie-est-belle-notes-longevity-and-buying-guide` |
| `assets/spanish-seo/d1.json` | `/guias/guia-perfumes-billie-eilish-perfiles-y-temporada` |
| `assets/spanish-seo/b4.json` | `/guias/guia-ysl-libre-y-ysl-myslf-notas-y-ocasiones` |
| `assets/spanish-seo/0c.json` | `/guides/prada-paradoxe-and-prada-fragrances-buying-guide` |
| `assets/spanish-seo/c9.json` | `/guias/guia-prada-paradoxe-y-fragancias-prada-como-elegir` |
| `assets/spanish-seo/b9.json` | `/guias/guia-bharara-king-y-mandarin-sky-notas-y-rendimiento` |
| `assets/spanish-seo/bb.json` | `/guides/stronger-with-you-intensely-and-bottle-sizes-guide` |
| `assets/spanish-seo/ae.json` | `/guias/guia-stronger-with-you-intensely-y-tamanos-de-botella`<br>`/guias/guia-good-girl-carolina-herrera-ediciones-y-tamanos` |
| `assets/spanish-seo/b5.json` | `/guides/scandal-and-la-bomba-carolina-herrera-notes-and-guide` |
| `assets/spanish-seo/fe.json` | `/guides/paris-hilton-and-celebrity-perfumes-wear-guide` |
| `assets/spanish-seo/4b.json` | `/guias/guia-perfumes-paris-hilton-y-celebridades-uso-y-eleccion` |
| `assets/spanish-seo/d5.json` | `/guias/guia-victoria-secret-bombshell-y-brumas-como-elegir` |
| `assets/spanish-seo/d9.json` | `/guides/dior-homme-and-miss-dior-notes-and-wear-guide` |
| `assets/spanish-seo/f0.json` | `/guias/guia-dior-homme-y-miss-dior-notas-y-ocasiones` |
| `assets/spanish-seo/f9.json` | `/guides/burberry-her-and-burberry-goddess-scent-guide` |
| `assets/spanish-seo/b6.json` | `/guias/guia-burberry-her-y-burberry-goddess-notas-y-eleccion` |
| `assets/spanish-seo/e1.json` | `/guides/acqua-di-gio-and-armani-code-travel-sizes-guide` |
| `assets/spanish-seo/fb.json` | `/guias/guia-acqua-di-gio-y-armani-code-tamanos-de-viaje` |
| `assets/spanish-seo/9e.json` | `/guides/jovan-musk-and-classic-musk-scents-guide` |
| `assets/spanish-seo/3d.json` | `/guias/guia-jovan-musk-y-fragancias-almizcladas-clasicas`<br>`/guias/guia-elizabeth-taylor-y-perfumes-florales-clasicos` |
| `assets/spanish-seo/f1.json` | `/guides/kenneth-cole-reaction-and-casual-body-sprays-guide` |
| `assets/spanish-seo/f4.json` | `/guias/guia-kenneth-cole-reaction-y-sprays-casuales` |
| `assets/spanish-seo/d4.json` | `/guias/guia-ralph-lauren-y-polo-red-tamanos-y-eleccion` |
| `assets/spanish-seo/2e.json` | `/guides/gucci-flora-and-gucci-scents-wear-guide` |
| `assets/spanish-seo/a4.json` | `/guias/guia-gucci-flora-y-fragancias-gucci-notas-y-uso` |
| `assets/spanish-seo/9f.json` | `/guias/guia-dolce-gabbana-light-blue-y-grandes-formatos` |
| `assets/spanish-seo/f7.json` | `/guides/spicebomb-night-vision-and-evening-wear-guide` |
| `assets/spanish-seo/fd.json` | `/guias/guia-spicebomb-night-vision-y-fragancias-de-noche` |
| `assets/spanish-seo/2c.json` | `/guias/guia-boss-bottled-night-y-hugo-boss-20ml-guia` |
| `assets/spanish-seo/0f.json` | `/guias/guia-ramz-lattafa-y-qaed-al-fursan-notas-y-duracion` |
| `assets/spanish-seo/8b.json` | `/guides/game-of-spades-and-niche-inspired-scents-guide` |
| `assets/spanish-seo/8c.json` | `/guias/guia-game-of-spades-y-perfiles-inspirados-en-nicho` |
| `assets/spanish-seo/ca.json` | `/guides/ariana-grande-and-sweet-gourmand-perfumes-guide` |
| `assets/spanish-seo/d7.json` | `/guias/guia-nautica-blue-y-colonias-frescas-diarias` |
| `assets/spanish-seo/eb.json` | `/guias/guia-angel-mugler-25ml-y-notas-ambar-y-patchouli` |
| `assets/spanish-seo/a9.json` | `/guides/night-de-paris-and-affordable-evening-scents-guide` |
| `assets/spanish-seo/4c.json` | `/guias/guia-night-de-paris-y-fragancias-accesibles-de-noche` |
