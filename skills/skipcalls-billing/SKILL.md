---
name: skipcalls-billing
description: Check a SkipCalls plan, minutes and limits, and start a subscription checkout. Works only in Cursor; in other AI clients the user manages billing on the web. Use when the user asks which SkipCalls plan they have, how many minutes are left, what plans they can choose, or wants to subscribe.
compatibility: Cursor only. Claude, ChatGPT and other clients do not have these tools; billing is finished on the web.
allowed-tools: getOverview getAccount getBillingInfo startSubscriptionCheckout onboarding_get_status
---

# SkipCalls: plan and checkout

Use the SkipCalls MCP server (`https://be.skipcalls.com/mcp`). If it is not
connected yet, use the `skipcalls` skill first. `allowed-tools` lists SkipCalls
MCP tool names; your client may prefix them with the server name.

`getBillingInfo` and `startSubscriptionCheckout` exist only in Cursor. In any
other client, including Claude, do not search for them: the human checks or
chooses a plan on the web at https://app.skipcalls.com.

## Check the plan

`getBillingInfo` returns the current plan, minutes, limits and the plans this
account can choose with their exact IDs. Quote only the plans, prices and
minutes it returns.

## Subscribe

1. Call `getBillingInfo` and show the plans it returns.
2. Wait until the human confirms one exact plan, price, billing period and
   trial. A yes to an earlier, different proposal does not count.
3. `startSubscriptionCheckout` returns a Stripe checkout link. Give it to the
   human; they pay there. Never ask for card details in chat.
4. The plan is inactive until Stripe confirms payment. Call `getBillingInfo`
   again before you say it is active, then `onboarding_get_status` if setup is
   not finished.

Only the account owner can start a checkout. Cancelling or changing an existing
plan happens in the SkipCalls app.
