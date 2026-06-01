# Security Policy

## Reporting a vulnerability

Email **security@nearnow.app**. We respond within 48 hours.

Please include:
- Vulnerability type (e.g., XSS, IDOR, SSRF)
- Steps to reproduce
- Impact assessment
- Optional: proposed fix

We pledge:
- No legal action against good-faith research that doesn't degrade service or violate user privacy
- Coordinated disclosure with the reporter named (if desired) once a fix ships
- Hall-of-fame credit on this page

## In scope

- `nearnow.app` and `api.nearnow.app`
- This repository's source

## Out of scope

- Social engineering of NearNow staff
- DoS / volumetric attacks
- Issues requiring physical access
- Findings in third-party services (report directly to vendor)

## Hardening already in place

- HTTPS everywhere
- HSTS via Vercel + Railway
- Helmet middleware (CSP, frame deny, etc.)
- Rate limiting at every public endpoint
- JWT with 30-day expiry, no refresh tokens to revoke
- Server-side proximity validation — clients cannot forge "I'm nearby"
- Geohash precision 7 — never store raw GPS
- Soft-delete with PII anonymization
- Row-level security on Supabase (service-role-only writes)
- DPDP Act 2023 grievance officer: privacy@nearnow.app

## Hardening backlog

- [ ] CSP header tuning (currently default helmet)
- [ ] Subresource integrity on third-party scripts
- [ ] 2FA for admin accounts
- [ ] Webhook signature validation if any vendor adds webhooks
- [ ] Penetration test before 10K user milestone
