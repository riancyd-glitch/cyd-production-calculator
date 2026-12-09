# CYD Production Calculator

An offline Windows desktop app that turns a custom costume or prop project into a full production cost and a defensible selling price. It was built for **CYD STUDIO**, a costume and cosplay production workshop in Jakarta, Indonesia.

> Source shown for portfolio purposes. The default numbers in this repository are sample values, not CYD STUDIO's real rates.

## The problem

Handmade costume work is easy to underprice. Pricing from material cost alone ignores staff labor, workshop overhead, the owner's own working days, payment-provider fees, and currency conversion for international customers. This app makes every cost component explicit before a quote is given.

## Features

- **Cost breakdown per project:** direct materials, employee labor (days x daily rate), allocated workshop overhead, and owner labor are kept separate.
- **Pricing:** difficulty-based target markup, premium/standard/competitive price tiers, and live profit, margin, and markup figures.
- **Domestic and international pricing:** configurable international uplift, manual exchange rates (USD, EUR, CHF, SGD), plus shipping and export packing.
- **Payment-fee gross-up:** `final = base / (1 - fee/100)`, so the net amount received stays on target after provider fees.
- **Local customer CRM** with a marketing-consent field and JSON/CSV export.
- **Exports:** project sheet to XLSX and internal quotation record to DOCX.
- **Backup and restore** of projects, customers, and settings as JSON.

## Calculation model

```
total cost     = direct costs + allocated overhead + owner labor
selling price  = total cost x (1 + markup / 100)
profit         = selling price - total cost
margin         = profit / selling price
international  = selling price x (1 + uplift) + shipping + export packing
final price    = international / (1 - payment fee / 100)
```

## Tech stack

- Electron (context isolation, sandboxed renderer, `nodeIntegration` off, narrow preload bridge)
- React 18 + Vite
- SQLite via `better-sqlite3`, stored locally in the user's app-data folder
- SheetJS (XLSX) and docx for exports
- electron-builder (NSIS installer)

## Running locally

Requirements: Windows 10/11 and Node.js 22 LTS.

```bash
npm install        # also rebuilds better-sqlite3 for Electron
npm run dev        # Vite + Electron in development mode
npm test           # calculation checks
npm run dist       # builds the Windows installer into release/
```

## Testing

`npm test` runs a small formula check script covering markup, target margin, and the payment-fee gross-up (including invalid fee input). `npm run build` (Vite production build) also passes. There are no UI or database tests yet.

## Status

Version 1.5.0, used internally at CYD STUDIO for production quotes. The costing logic has since also been brought into the web-based [CYD Integrated App](https://github.com/riancyd-glitch/cyd-integrated-app).

See [AUDIT-AND-CHANGELOG.md](AUDIT-AND-CHANGELOG.md) for the latest changes.

## Author

**Rian Cahyadi**, founder of CYD STUDIO.

## License

Copyright (c) 2026 Rian Cahyadi. All rights reserved. See [LICENSE](LICENSE).
