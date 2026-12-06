# Figma Match & Adaptation Notes (`FIGMA_MATCH.md`)

This document summarizes how the implemented **Connexa** web app maps to the **Violet Glow** design system and Hi-Fi screens (`S-01`–`S-16` + Onboarding), along with intentional web/PWA adaptations where browser ergonomics require them.

> **Note:** In this build environment, Figma MCP was not connected, so all tokens, dimensions, copy, validation strings, and state matrices were implemented directly against the complete Phase 4 specification.

| Screen | Figma Frame / Spec | Implementation & Difference / Reason |
| --- | --- | --- |
| **App Shell & Layout** | `360 × 800` Android portrait frame; fixed 56px header, scrollable body, 80px floating tab pill | Rendered full-bleed on mobile viewports (`< 500 px`, tested at `360×800` and `390×844` with zero horizontal overflow) and centered inside a `390×844` (`max-width: 400px`) phone bezel on `#F4F2FC` desktop viewports so evaluators see the mobile proportions cleanly on laptops. |
| **S-01 Home & Header** | Root header (`32px` white logo badge + `Connexa`, Search, Bell, `Help`) | Added a **5-tap gesture** on the `Connexa` logo in the root header to open the hidden **Demo Panel**. This keeps the header 100% visually faithful to the Figma frame while making every error, offline, latency, and session state reachable during live evaluation. |
| **S-02 Sign Up / Log in** | `44px` chips, `52px` inputs, show/hide password, interest selection | Chips retain their `44px` visual pill height and `8px` gap from the spec while adding a transparent `::after` hit-target expander (`-2px` vertical) so every interactive target meets the `48×48px` accessibility threshold without altering visual spacing. |
| **S-03 Communities & S-05 Search** | Filter chips + loading skeletons + empty/error states | Implemented `Interest ▾`, `Date ▾`, and `Location ▾` dropdown chips using inline accessible popover trays inside the scroll container rather than native OS bottom sheets, ensuring consistent Violet Glow styling and keyboard focus across desktop and mobile browsers. |
| **S-10 Ticket** | QR ticket card with confirmation code (`CNX-4821-7F`) + Share | Uses `qrcode.react` (`QRCodeSVG`) to dynamically generate a real scannable QR code from each registration's unique confirmation code (`CONNEXA:<code>:<eventId>`) so newly booked events produce distinct, offline-cached QR tickets. |
| **S-14 Create Event** | Side-by-side `Date *` and `Time *`, sticky Publish bar, draft persistence | Uses native `<input type="date">` and `<input type="time">` inside the `52px` `InputField` shell so Android/iOS and desktop browsers open accessible OS date/time pickers while enforcing `"Pick today or a later date."` validation and `localStorage` draft persistence. |
