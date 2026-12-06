# Subscription, setting and service worker

Status: needs-triage
Blocked by: none
Spec: ../spec.md

## What to build

The opt-in prompt and the setting (one switch per kind), the browser subscription with the VAPID public key, its storage in `urb_push_subscriptions`, and the `push` / `notificationclick` handlers of the service worker.

## Acceptance criteria

- [ ] No permission request before an explicit click of the player.
- [ ] Turning the setting off or signing out deletes the subscription of the device.
- [ ] A click on a notification opens or focuses the game on its subject.
- [ ] On iOS outside an installed PWA, the setting explains why it is unavailable.
