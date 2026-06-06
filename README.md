<div align="center">

<img src="https://readme-typing-svg.demolab.com?font=Fira+Code&size=28&pause=1000&color=6366F1&center=true&vCenter=true&width=600&lines=Automated+Cold-Outreach+Pipeline;One+Domain+In.+Zero+Humans.+Deals+Out." alt="Typing SVG" />

<br/>

> **Type one domain. Walk away. Come back to sent emails.**

<br/>

[![Node.js](https://img.shields.io/badge/Node.js-22+-43853D?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org)
[![Ocean.io](https://img.shields.io/badge/Ocean.io-Lookalikes-0EA5E9?style=for-the-badge&logo=waves&logoColor=white)](https://ocean.io)
[![Prospeo](https://img.shields.io/badge/Prospeo-Prospects-8B5CF6?style=for-the-badge&logoColor=white)](https://prospeo.io)
[![Eazyreach](https://img.shields.io/badge/Eazyreach-Emails-10B981?style=for-the-badge&logoColor=white)](https://eazyreach.app)
[![Brevo](https://img.shields.io/badge/Brevo-Send-F59E0B?style=for-the-badge&logoColor=white)](https://brevo.com)

<br/>

[![Dry Run](https://img.shields.io/badge/🧪_dry--run-zero_API_keys_needed-success?style=flat-square)](/)
[![Resilient](https://img.shields.io/badge/⚡_resilient-rate_limit_aware-blue?style=flat-square)](/)
[![Safe](https://img.shields.io/badge/🛡️_safe-checkpoint_before_send-orange?style=flat-square)](/)

</div>

---

## ⚡ What happens when you run it

```
$ node index.js stripe.com
```

```
◆ Stage 1  Ocean.io  ·  Finding lookalike companies
  ✔  Found 8 companies → braintreepayments.com, adyen.com, squareup.com ...

◆ Stage 2  Prospeo  ·  Finding decision-makers
  →  Sarah Chen (VP of Sales) — braintreepayments.com
  →  Marcus Williams (Chief Revenue Officer) — adyen.com
  →  Priya Patel (VP of Marketing) — squareup.com
  ✔  Found 6 prospects across 3 companies

◆ Stage 3  Eazyreach  ·  Resolving work emails
  →  Sarah Chen → sarah.chen@braintreepayments.com  ✔
  →  Marcus Williams → marcus.williams@adyen.com    ✔
  ✔  Resolved 6 verified emails

  ⚠  SAFETY CHECKPOINT  ────────────────────────────
  │  6 contacts. Review before anything sends.       │
  │  Proceed? [y/N]                                  │
  ─────────────────────────────────────────────────

◆ Stage 4  Brevo  ·  Sending personalized outreach
  →  Sent to Sarah Chen <sarah.chen@braintreepayments.com>
  →  Sent to Marcus Williams <marcus.williams@adyen.com>
  ✔  6 sent. 0 failed.

──────────────────────────────────────────────────
  ✔  Pipeline complete. Done. ✨
──────────────────────────────────────────────────
```

---

## 🗺️ The Pipeline

```
   You type this                    This all happens automatically
   ───────────                      ──────────────────────────────

   stripe.com   ──▶   [ Ocean.io ]  ──▶  braintreepayments.com
                                         adyen.com
                                         squareup.com
                                         recurly.com ...
                            │
                            ▼
                      [ Prospeo ]   ──▶  Sarah Chen · VP Sales
                                         Marcus Williams · CRO
                                         Priya Patel · VP Marketing
                                         + LinkedIn URLs
                            │
                            ▼
                     [ Eazyreach ]  ──▶  sarah.chen@braintree.com ✔
                                         marcus.williams@adyen.com ✔
                                         priya.patel@squareup.com  ✔
                            │
                            ▼
                      [ Brevo ]     ──▶  📧 Personalized email sent
                                         📧 Personalized email sent
                                         📧 Personalized email sent
```

| # | Tool | Does what |
|:-:|------|-----------|
| 1 | **[Ocean.io](https://ocean.io)** | Finds companies that look like your best customer |
| 2 | **[Prospeo](https://app.prospeo.io/api)** | Surfaces C-suite & VP contacts + LinkedIn URLs |
| 3 | **[Eazyreach](https://eazyreach.app)** | Resolves LinkedIn → verified deliverable work email |
| 4 | **[Brevo](https://app.brevo.com)** | Fires a personalized HTML email to each contact |

---

## 🚀 Get running in 2 minutes

### Without any API keys (demo mode)

```bash
git clone https://github.com/YOUR_USERNAME/outreach-pipeline.git
cd outreach-pipeline
npm install
node index.js stripe.com --dry-run
```

> Full pipeline runs end-to-end with realistic mock data.
> All 4 stages fire. Checkpoint appears. You confirm. "Emails sent."
> Zero API credits. Perfect for demoing.

### With real API keys

```bash
cp .env.example .env
# Fill in your keys, then:
node index.js stripe.com
```

---

## 🔑 API Keys setup

| Variable | Get it here | Free tier |
|---|---|:-:|
| `OCEAN_API_KEY` | [ocean.io](https://ocean.io) → Settings → API | ✅ |
| `PROSPEO_API_KEY` | [app.prospeo.io/api](https://app.prospeo.io/api) | ✅ |
| `EAZYREACH_API_KEY` | [eazyreach.app](https://eazyreach.app) → Settings → API | ✅ |
| `BREVO_API_KEY` | [app.brevo.com](https://app.brevo.com) → SMTP & API → API Keys | ✅ |
| `SENDER_EMAIL` | Your verified Brevo sender address | — |

> All tools have a free tier. No credit card needed to test.

---

## 🛡️ Safety checkpoint

Before a **single** email fires, you see exactly who you're about to contact:

```
  ⚠  SAFETY CHECKPOINT — Review before sending
  ────────────────────────────────────────────────────────────────
  │  #  │ Name               │ Title                │ Email                        │
  ├─────┼────────────────────┼──────────────────────┼──────────────────────────────┤
  │  1  │ Sarah Chen         │ VP of Sales          │ sarah.chen@braintree.com     │
  │  2  │ Marcus Williams    │ Chief Revenue Officer │ marcus.williams@adyen.com    │
  │  3  │ Priya Patel        │ VP of Marketing      │ priya.patel@squareup.com     │
  ────────────────────────────────────────────────────────────────
  6 email(s) are about to be sent. This action cannot be undone.

  Proceed with sending? [y/N]
```

Type `y` → emails send. Anything else → **zero emails sent**, clean exit.

---

## 🏗️ Project structure

```
outreach-pipeline/
│
├── 📄 index.js                 ← Entry point. Runs all 4 stages in sequence.
├── 📄 .env.example             ← Copy to .env and fill in your keys.
│
├── 📁 stages/
│   ├── 01_ocean.js             ← Finds lookalike companies via Ocean.io
│   ├── 02_prospeo.js           ← Finds C-suite / VP contacts via Prospeo
│   ├── 03_eazyreach.js         ← Resolves work emails via Eazyreach
│   └── 04_brevo.js             ← Sends personalized emails via Brevo
│
└── 📁 utils/
    ├── logger.js               ← Coloured terminal output
    ├── retry.js                ← Exponential back-off + Retry-After handling
    ├── emailCopy.js            ← Builds personalized HTML + text email per contact
    ├── checkpoint.js           ← Shows contact table, waits for y/N
    └── mockData.js             ← Realistic mock data for --dry-run mode
```

---

## 🧠 Design decisions

**Each stage is one function, one file.**
`stages/0N_*.js` exports a single async function — input in, output out. Every stage is independently testable and replaceable without touching anything else.

**Partial failures don't kill the run.**
If Prospeo finds nobody at one company, or Eazyreach can't resolve an email, that item is skipped and logged. The pipeline continues with everything else.

**Rate-limit aware by default.**
`utils/retry.js` reads the `Retry-After` header on 429s and waits exactly as long as the API asks. Each stage also adds small inter-request pauses to stay inside free-tier limits.

**Email copy lives in one place.**
Edit `utils/emailCopy.js` to change the pitch. The pipeline only needs `{ subject, htmlBody, textBody }` back — everything else is yours.

---

## ⚠️ Edge cases handled

| Scenario | What happens |
|---|---|
| Ocean.io returns 0 lookalikes | Pipeline exits early with a clear message |
| Prospeo finds no one at a domain | Warning logged, other domains continue |
| Eazyreach marks email risky / invalid | Contact dropped silently, never emailed |
| Any API returns `429` | Reads `Retry-After`, waits, retries up to 3× |
| Any API returns `5xx` | Exponential back-off, retries up to 3× |
| User presses `n` at checkpoint | Zero emails sent, clean exit |

---

## ⚙️ Configuration

| Variable | Default | Description |
|---|---|---|
| `MAX_COMPANIES` | `10` | Max lookalike companies fetched from Ocean.io |
| `MAX_PROSPECTS_PER_COMPANY` | `3` | Max contacts per company from Prospeo |
| `SENDER_NAME` | `Outreach Bot` | Display name on sent emails |

---

<div align="center">

**Built for the [Vocallabs](https://vocallabs.in) SDE take-home assignment.**

Made with Node.js · [Ocean.io](https://ocean.io) · [Prospeo](https://prospeo.io) · [Eazyreach](https://eazyreach.app) · [Brevo](https://brevo.com)

</div>
