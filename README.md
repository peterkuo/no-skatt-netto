# NO Net Salary & Trinnskatt

An offline-first Norwegian salary and tax calculator (`data-region="NO"`) built on official **Skatteetaten 2025–2026** rates: 22% Alminnelig inntekt (18.5% in Finnmark & Nord-Troms), 5-tier Trinnskatt (1.7%–17.7% in 2025 / 1.7%–17.8% in 2026), Trygdeavgift (7.7% in 2025 / 7.6% in 2026 with 99,650 NOK threshold & 25% phase-in), Minstefradrag (46% capped), and Personfradrag.

## Features

- **2026 & 2025 Tax Years**: Switch between official Skatteetaten 2026 and 2025 brackets and rates.
- **Bidirectional & Period Toggle**: Compute **Gross → Net** or **Target Net → Gross** using exact integer øre (`1 NOK = 100 øre`) arithmetic, with Annual or Monthly (`÷12`) input plus regular 10.5-month withholding reference.
- **5-Tier Trinnskatt Breakdown**: Visualizes how much of your income falls into Trinn 1–5 and the marginal tax rate.
- **Deductions & Tiltakssonen**: Collapsible exceptions panel for extra Alminnelig inntekt deductions (interest, union dues, travel) and Finnmark & Nord-Troms (18.5% + Finnmarksfradrag).
- **A4 Print & Offline HTML**: Clean `@media print` A4 tax summary and portable single-file `offline.html` with zero external runtime dependencies.

> **Disclaimer**: Local estimate only for Norway (2025–2026 Skatteetaten rules). Does not constitute official tax, legal, or financial advice.

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/no-skatt-netto/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input and actions. Local previews, offline launches and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use `Ctrl+S`, `⌘S` or **? → Download offline HTML** to save a fixed offline single-file copy.

Language support in this `Beta` release covers Norwegian Bokmål (`nb`) and English (`en`), falling back to `en` for other primary browser languages. Preferences and calculator inputs stay locally on your device.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node ../webapp-kit/tools/stability-lint.mjs . --strict
node ../webapp-kit/tools/stability-smoke.mjs .
node tools/preview.mjs
```

Open [the preview](http://127.0.0.1:4173/). Check `tools/directory-names.json` before publishing to the shared [TaiOne Web Apps directory](https://peterkuo.github.io/webApps/).

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
