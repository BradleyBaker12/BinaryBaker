# Binary Baker redesign

## Direction and page map
Make the public site feel like Bradley's independent studio. Retain the real founder, Gauteng location, project links and scope/review/ownership promises from the current site.

1. Navigation: retain routes and logo, add active states, a skip link and scroll progress.
2. Hero: warm paper, direct personal introduction, oversized type and custom workbench illustration. Remove stock code imagery and glow effects.
3. Work: two generous project identity illustrations with clear links to the real websites. Do not present illustrations as screenshots.
4. Services: numbered open rows with concise descriptions and moving arrows.
5. Studio: a personal note and the actual three-stage working process.
6. Contact: blue closing section with quote and email actions.
7. Shared shell: improve navigation and reveal behavior across public routes while retaining secondary page content and existing forms.

## Motion and accessibility
Stagger the entrance once. Reveal sections as they enter the viewport. Move artwork and arrows on hover and keyboard focus. Keep native scrolling. Support reduced motion, visible focus, mobile stacking and large tap targets. Reveal content immediately without IntersectionObserver.

## Verification and boundaries
Run production build and SEO checks; inspect desktop and mobile. Preserve existing uncommitted work, backend, authentication and billing. The initial homepage pass has now been extended across the public site, service pages, forms, legal reading views and account entry. Shared private workspace styling and mobile-navigation improvements apply across staff and client routes.

## Whole-site implementation map
- Shared navigation: visible wordmark, grouped service navigation on desktop and mobile, current-page states, client access and comprehensive footer including newsletter and both legal pages.
- About: founder-led studio story, the meaning behind the name, open principles and a simple contact invitation.
- Services: one clear index linking all four service routes, with design/SEO/mobile capabilities retained and process explained without stock imagery.
- Service detail pages: flexible paper hero, concise service notes, existing deliverables/process and related-service links.
- Portfolio: broad introduction, larger project presentation, accessible filters, useful image fallbacks and retained live CMS projects.
- Journal and posts: readable text, clear metadata, spacious article layouts and visible loading/error/empty states.
- Contact and quote: personal introductions, visibly grouped fields, strong focus states, retained validation, consent and submission logic.
- Newsletter: honest availability page with journal and email links. The old form did not store subscriptions, so it no longer reports a false success.
- Privacy and terms: restrained reading layout and optional section navigation, with the existing policy text unchanged.
- Portal and account setup: clear account-entry styling, retained login/reset/invite flows.
- Not-found and dynamic missing-content states: useful recovery links with the same visual system.
- Staff/client/customer workspaces: quieter typography and surfaces, navigation review, preserve access controls and operational features. Authenticated records cannot be visually verified without an authorized session.
- Verification: desktop/mobile route sweep, public internal-link crawl, form validation, navigation/keyboard checks, reduced motion and production prerender build. Do not submit real inquiries or mutate customer records during checks.

## Completed verification
- 42 route/viewport checks at desktop and phone widths: no horizontal overflow, broken in-page anchors or uncaught runtime errors.
- Desktop service navigation, mobile navigation, Escape/focus return, current-page states and route scroll reset checked.
- Contact required-field validation and quote conditional fields checked without sending an inquiry.
- Reduced-motion rendering checked.
- Production build, SEO validation and the 14 prerendered public routes checked.
- Authenticated workspaces received shared visual/navigation improvements. Real-record workflows and live CMS article content still require an authenticated/connected-session review; no customer records were changed.
- Newsletter subscriptions were never connected in the original page. The replacement accurately directs visitors to the journal and email until a provider is configured.

## Palette refinement and screenshot review
Cream is now a small supporting colour. The main reading surface is cool white, introductions use pale blue, studio sections use sage, and footers/closing invitations use navy. Cobalt remains the action colour.

The screenshot review led to these corrections:
- Existing homepage client examples remain available on the portfolio when the CMS has no entries.
- Portfolio visit controls are no longer hidden by an overly broad blur selector.
- Full-width portfolio items fit the actual two-column grid.
- Failed live images can fall back to stored images, then clearly labelled identity artwork.
- Numbered service lists keep their two-digit numbers on one line.
- Short-page footers reach the bottom of the screen without an empty strip below them.
- The journal no longer advertises subscriptions that are not connected.
- The WhatsApp control is smaller and uses the quieter site palette, with its text available on hover and keyboard focus.

Screenshots are reproducible with `node scripts/capture-site.mjs` against the local Vite server. Private routes are captured at their sign-in gate when no authenticated session is available; no sign-in or customer records are fabricated for review.
