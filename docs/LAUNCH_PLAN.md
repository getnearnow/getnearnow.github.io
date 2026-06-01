# Launch Plan

NearNow is a hyperlocal network. It only works with density. Launch must concentrate users in one place at one time.

## Anchor strategy: one venue at a time

Pick **one** of:
1. **DSCE Cafeteria** (Kumaraswamy Layout) — students, lower friction, weekday lunch
2. **Manyata Tech Park, Block G** — professionals, higher LTV, week-long ramp

Don't soft-launch in both. Density is everything.

## T-14: pre-launch checklist

- [ ] Production deployed, smoke tests passing (see DEPLOYMENT.md)
- [ ] At least 3 reports tested through admin queue end-to-end
- [ ] Privacy policy reviewed by counsel
- [ ] Status page live at status.nearnow.app
- [ ] Sentry alerts wired
- [ ] OTP email deliverability verified to gmail, outlook, college domains
- [ ] 50 invite codes generated and assigned to seed users
- [ ] Onboarding ambassador identified at anchor venue
- [ ] Two recurring rooms scheduled (e.g., "Mon 11am Coffee Sync") to seed feed
- [ ] Crisis comms draft (for "what if it goes wrong" press)

## T-7: seed week

Goal: every active user finds at least one other person nearby.

- Day -7: 20 invites to top of network
- Day -5: 30 invites to next ring + onboarding tour at anchor venue
- Day -3: switch on morning pulse cron
- Day -1: smoke test full flow with 5 friends in person

## T-0: launch day at anchor venue

- 07:00 — Sentry quiet hours off, on-call active
- 09:00 — Morning pulse fires
- 10:00 — Ambassador at anchor venue with 20 invite cards
- 11:00 — Soft-create first 3 rooms manually to prime the feed
- 12:00 — Lunch peak; monitor admin queue every 15 min
- 16:00 — Snack window; second wave
- 19:00 — Pulse off; analytics review

## North-star metric

> Median **show-up time** — minutes from user opening the app to physically meeting someone IRL.

Target by Week 4: < 30 minutes at the anchor venue.

Don't optimize for DAU until show-up rate is healthy at the anchor. A 50-DAU venue that works is a foundation; a 500-DAU city that doesn't isn't.

## Expansion gating

Move to a second venue only when:
- Anchor venue has 50+ rooms/week sustained for 2 weeks
- Show-up rate is verified > 60% (via lightweight "did you meet?" exit prompt)
- One ambassador is identified at the next venue

## Channels (in priority order)

1. **In-venue physical** — posters, cards, ambassador chats. Highest conversion.
2. **Whatsapp/Slack invites** — referral codes carry context.
3. **University/company internal forums** — single-domain announcements.
4. **Twitter / LinkedIn organic** — only after density is real, not before.
5. **Paid acquisition** — never until anchor venue compounds.

## Press hold

No press until Week 6. Story is "we made a thing for a place" — not the typical "we launched an app."

## Kill criteria

If by Week 4 at the anchor venue:
- < 10 DAU sustained, or
- > 30% of joined rooms result in 0 messages exchanged, or
- > 5% block rate per user

…stop adding features. Diagnose in-person. Talk to 20 users at the venue. Don't ship a redesign hoping it'll fix density.
