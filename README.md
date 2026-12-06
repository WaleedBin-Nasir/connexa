# Connexa — Communities & Events (CS3014 Phase 4)

**Connexa** is a mobile-first, installable Progressive Web App (PWA) built with React 18, TypeScript, and Vite for discovering local communities, workshops, and events in one place. It implements the **Violet Glow** design system and covers all member and organizer flows (S-01 through S-16 plus first-launch onboarding), complete with simulated network latency (`500–900 ms`), persistent `localStorage` state, and reachable empty, loading, offline, and error states.

## Quick Start

```bash
npm i
npm run dev
```

To build the production PWA bundle:

```bash
npm run build
npm run preview
```

## Test Logins

| Role | Name | Email | Password | Notes |
| --- | --- | --- | --- | --- |
| **Member** | Hamza Raza | `hamza@example.com` | `Connexa123` | Seeded with 2 upcoming registrations (`Photography Walk: Old City`, `Futsal Night`), joined `Tech Society`, and pending `Photography Faisalabad` |
| **Organizer** | Sana Iqbal | `sana@example.com` | `Connexa123` | Sees **Organizer Tools** on Home & Profile; manages `Photography Faisalabad` and organizer events |

New accounts created via **Sign up** are created as `member` accounts and persist in `localStorage`.

## Hidden Demo Panel (Error, Offline & Latency States)

Tap the **Connexa** logo in the top-left of the root header **5 times** (within ~1.8 seconds) to open the **Demo Panel**:

- **Simulate offline**: Displays offline banners (`"No internet. Showing saved data."`, `"No internet. Your ticket is saved on this phone."`) and the full-screen `"You’re offline"` state on Search.
- **Simulate server error**: Triggers `"Connexa is having trouble"` / `"Couldn’t load…"` error states with `[Try again]`.
- **Slow network**: Increases simulated loading delay to `~1.7 s` so skeleton cards and spinners are clearly visible.
- **Fail next payment**: Causes the first **Confirm** tap on **Register: Review (S-09)** to show `"Payment failed. Your details are kept."`, while retrying succeeds.
- **Fail next publish**: Causes the first **Publish event** tap on **Create Event (S-14)** to show `"Couldn’t publish. Your details are kept."`, while retrying succeeds.
- **Expire session**: Opens the `"Your session expired"` dialog over the 55% `#14183A` scrim.
- **Test notifications off**: Opens the `"Notifications are off"` permission prompt.
- **Reset demo data**: Restores all seeded communities, events, registrations, and filters.

## Project Structure

```
src/
├── components/   # Reusable Design System primitives (Button, InputField, Chip, Tag, Header, TabBar, Cards, Feedback, DemoPanel)
├── context/      # AppContext with localStorage persistence & pending join auth resume
├── data/         # Local mock JSON datasets (users, communities, events, help FAQs) and constants
├── hooks/        # useSimulatedLoad hook (520–840 ms latency + offline/server error hooks)
├── screens/      # Welcome + S-01 through S-16 screens
└── styles/       # Electric Cobalt & Acid Lime CSS design tokens & mobile-frame shell
```

## Deployment & PWA Install

- **Live URL (Vercel):** https://connexa-nine.vercel.app
- **GitHub Repository:** https://github.com/WaleedBin-Nasir/connexa
- Configured with `HashRouter` for zero-config static hosting on **Vercel** (`vercel.json`) or **Netlify** (`netlify.toml`).
- Includes `vite-plugin-pwa` manifest (`192×192`, `512×512`, `maskable` icons) and Workbox offline shell caching. In Chrome/Edge/Android, use **Install Connexa** from the browser address bar or menu.

## Team & Attribution

- **CS3014 HCI Project — Phase 4 Implementation**: Built by the Connexa team (design tokens & component architecture, member T1/T2 flows, organizer T3 flow, accessibility & state coverage).
- **Icons**: [Lucide Icons](https://lucide.dev/) — ISC License.
- **Typography**: [Plus Jakarta Sans](https://fonts.google.com/specimen/Plus+Jakarta+Sans) — SIL Open Font License (OFL) via Google Fonts.
- **QR Code Rendering**: `qrcode.react` — ISC License.
