# RythuDirect

A mobile-first, voice-first agricultural marketplace hackathon MVP. Farmers, buyers/rice mills and service centre operators share a connected browser-local demo. No backend, database, paid service, API key or environment variable is required.

## Start with Docker

Install Docker with Compose, then run from this folder:

```sh
docker compose up --build
```

Open **http://localhost:3000**. Compose maps host port 3000 to Nginx port 80. The multi-stage Dockerfile builds a static Vite version of the same React application, then serves it using Nginx with SPA fallback. No `.env` file is required.

## Development

```sh
bun install
bun run dev
```

The Lovable app uses React 19, TypeScript, TanStack Start/Router, Vite, Tailwind v4 and Lucide. The separate Docker client entry intentionally preserves the platform's TanStack Start hosting configuration while delivering the requested static Nginx deployment.

## Complete hackathon demonstration

1. Select **Farmer** and open **Sell My Crop** (or **Start selling**).
2. Select **తెలుగు** in the voice-language selector.
3. Click the simulated voice action (Telugu: **వాయిస్ నమూనా**). No microphone is needed.
4. Verify Sona Masoori Paddy, 100 bags, 75 kg per bag, ₹1,650 per bag, Kakinada, Andhra Pradesh, Premium, Ready. Every field is editable.
5. Review the details (**వివరాలు చూడండి**), then publish (**ప్రకటించండి**). The new listing reference appears in My listings.
6. Select **Buyer / Rice Mill** (Telugu: **కొనుగోలుదారు**). Your new listing is first in the marketplace; its reference distinguishes it from sample listings.
7. Open it using the arrow, enter a buyer name, quantity and price, and select **Submit offer**.
8. Switch to **Farmer**, open **Buyer offers**, and accept the offer (**ఆఫర్ అంగీకరించండి**).
9. Verify the **Order confirmed!** screen, total value and listing reference. Select **My Orders** (**నా ఆర్డర్లు**) to see the order.
10. Reload the page to verify listings, offers and orders persist in this browser. **Reset Demo** restores the original samples after confirmation.

Operators can create an assisted listing with farmer name, contact and recorded consent. Review and publish produces a unique listing reference and makes it available to buyers. Accepted offers reserve bags, and cannot be accepted twice.

## Voice and accessibility

- English, Telugu and Hindi major navigation and action labels.
- Browser SpeechRecognition / webkitSpeechRecognition when available, with a friendly fallback. Live microphone access requires localhost or HTTPS, browser support and permission; recognition may depend on the browser's speech service and network.
- Deterministic simulated input works without microphone access, API keys or network.
- Read-aloud actions use browser speechSynthesis. Telugu/Hindi voice availability depends on installed system voices. Details always remain visible.
- Large touch targets, labeled inputs, keyboard-accessible dialogs and reduced-motion support.

## Data and limitations

All farmers, buyers, prices and orders are illustrative sample data, not live market data. No payment or delivery is arranged. Data is persisted in localStorage on the current browser and origin; roles are demo views, not separate authenticated accounts. No data syncs across devices. Generated agricultural imagery is bundled; optional Google web fonts fall back to system sans-serif offline.

The parser supports the sample crop/location phrases and quantities/prices in all three languages, not arbitrary agricultural speech. Always review the editable fields before publishing.

## Tests

```sh
bunx vitest run src/features/marketplace/model.test.ts src/test/app-routing.test.tsx --maxWorkers=2
```

Tests cover the exact simulated crop values, three speech samples, consent/contact validation, quantity limits and confirmed order totals.
