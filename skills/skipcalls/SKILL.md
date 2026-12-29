---
name: skipcalls
description: Set up SkipCalls, a 24/7 AI phone receptionist that answers missed business calls, books appointments, and sends call summaries, or connect an existing account. Use when the user wants to connect SkipCalls, create or check their account, set up their first receptionist and phone number, forward their business line, connect a calendar, or asks how SkipCalls works.
allowed-tools: getOverview getAccount listAgents business_qa_list_profiles statusReport loadSkill searchHelpCenter onboarding_get_status onboarding_list_business_categories onboarding_save_business_profile onboarding_create_receptionist onboarding_complete_receptionist_setup onboarding_start_calendar_connection getCarrierForwardingInfo runForwardingTestCall updateTimezone notification_settings_get notification_settings_update memory_list memory_remember memory_forget submit_feedback
---

# SkipCalls: connect and set up

SkipCalls is an AI phone receptionist for small businesses. It answers the
business's calls, takes messages, books appointments, transfers to a person,
and places outbound calls the owner asks for. This skill gets an agent
connected and the account ready to take calls. Sibling skills cover the rest:
`skipcalls-receptionist` (how the receptionist behaves), `skipcalls-calls-leads`
(calls, contacts, follow-ups, appointments), `skipcalls-messaging` (texts and
outbound calls) and `skipcalls-billing` (plan and checkout, Cursor only).

`allowed-tools` lists SkipCalls MCP tool names. Your client may prefix them with
the server name (for example `mcp__skipcalls__listAgents`).

## Connect

- MCP clients: add the remote server `https://be.skipcalls.com/mcp`
  (streamable HTTP). It uses OAuth 2.1 Authorization Code with PKCE S256 and
  Dynamic Client Registration; the client discovers it from
  `https://be.skipcalls.com/.well-known/oauth-protected-resource`. The human
  signs in or signs up in the browser and approves access. Never ask for their
  password in chat.
- Browser or REST automation: follow `https://skipcalls.com/auth.md`. Operations
  are in `https://be.skipcalls.com/api-public-json`.
- Tool catalog with read/write access per tool:
  `https://skipcalls.com/.well-known/mcp.json`.

## First calls after connecting

1. `getOverview` once. It is the operator manual: product terms, which tool
   does which job, and editing rules. Read it silently.
2. Find out which account and business this is before anything else:
   `getAccount` (business name, timezone, who is connected),
   `listAgents` (receptionists, their IDs and phone numbers) and
   `business_qa_list_profiles` (businesses and which receptionist serves each).
   A brand-new account returns none; go to "First-time setup" below.
3. `statusReport` when the user asks how things are going.

If a tool named here is missing from your tool list, use your client's tool
search. Plan and checkout tools exist only in Cursor and have their own skill,
`skipcalls-billing`. In any other client, including Claude, do not search for
them: the human finishes billing on the web at https://app.skipcalls.com.

## Behavior rules

1. Never guess IDs. Copy receptionist, call, contact, calendar and question IDs
   exactly as a read tool printed them. Never shorten or rebuild one.
2. Get the account and business first (step 2 above). With several
   receptionists or businesses, ask which one; do not pick for the user.
3. Confirm right before every write: show the exact change (fields and new
   values, recipient, time) and wait for a clear yes in the same turn. A yes to
   an earlier, different proposal does not count.
4. Accepted is not delivered. A tool saying a request was accepted, queued or
   started is not proof it happened. Read the result back (status, test call
   outcome, onboarding status) before you tell the user it worked.
5. Recordings and call pages are links. Share the URL a tool returns; do not
   download, re-host, or paste audio.
6. Never invent phone numbers, prices, addresses, hours or other business
   facts. Ask the human.
7. Keep tokens, passwords, API keys and card details out of chat and logs.
   Payment happens only in Stripe-hosted Checkout opened by the human.

## First-time setup

If the account has no receptionist yet, draft the first one in this chat. The
human finishes on the web, or in the chat in Cursor.

`loadSkill({skillName: "onboarding"})` gives the in-app assistant's full
onboarding guidance (optional, read silently).

1. `onboarding_get_status` returns where setup stands and exactly one next
   step. Do only that step, then call it again.
2. No receptionist yet: ask for the business name and what the business does,
   in one message. Then call `onboarding_create_receptionist` with
   `businessName` and `industry`. The human's answer is the yes for this
   draft. Pass a receptionist name, greeting or call rules only if the human
   gave them; never invent them. On an account that is already active this
   creates a live receptionist right away, so say that and get a yes first.
3. Show the human the draft (name, greeting, call rules) with the returned link
   exactly as given. To change something, call the tool again with only the
   changed values; it updates the same draft.
   - In Cursor, checkout stays in the chat; see the `skipcalls-billing` skill.
   - In any other client, including Claude, the draft waits at
     https://app.skipcalls.com/?onboarding=1, where the human reviews it and
     finishes setup.
4. When the human says they are done, call `onboarding_get_status` and give
   them the phone number. It is assigned automatically; the user never picks
   or buys one here. If a receptionist exists without a number, use
   `onboarding_complete_receptionist_setup`.
5. Calendar (optional): `onboarding_start_calendar_connection` returns a
   Google or Outlook link. The human opens it in a signed-in browser; then
   recheck status. Other calendar providers connect in the SkipCalls app.

If the connection is read-only (Perplexity by default) or
`onboarding_create_receptionist` is missing, give the human
https://app.skipcalls.com/?onboarding=1 to set up on the web, and stop. After
they finish, confirm with `onboarding_get_status` and `listAgents`.

To change the business name, category or address of an existing profile, use
`onboarding_list_business_categories` for the category ID, then
`onboarding_save_business_profile` after confirmation; it overwrites those
fields.

## Forward the business line

`loadSkill({skillName: "forwarding"})` first. Then
`getCarrierForwardingInfo` returns verified carrier codes or portal steps with
the user's SkipCalls number filled in. Give the human those steps; you cannot
dial codes for them. After they say it is done and agree to a test,
`runForwardingTestCall` calls their regular line and reports whether the call
reached the receptionist. Report the actual result.

## Account settings

- `updateTimezone` (IANA name such as `America/Chicago`) after confirmation;
  scheduling depends on it.
- `notification_settings_get` / `notification_settings_update`: change only
  the settings the human named.
- `memory_list` / `memory_remember` / `memory_forget`: only when the human asks
  SkipCalls to remember or forget something about them.

## Product questions

For "how does SkipCalls do X" or "which plan has X", call `searchHelpCenter`
and answer from the returned articles with their links. Account facts come
from the account tools, not the help center.

When the user has product feedback or wants something SkipCalls does not offer,
confirm the wording and send it with `submit_feedback`, once per request and
without secrets or caller details.

Support: https://app.skipcalls.com/support or team@skipcalls.com.
