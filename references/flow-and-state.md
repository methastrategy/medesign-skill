# Booking, checkout, and persisted state

Identify the record that owns availability, price and confirmation. Keep the draft separate from the last confirmed state. Display why a slot is unavailable. Keep the total and currency visible through checkout review and retry. Revalidate a changed price or slot before submission.

| Event | Visible response | What to verify |
| --- | --- | --- |
| Select or review | Show the selected slot or order summary. Move focus to the step heading and keep choices available on Back. | A keyboard user can enter and leave the step without losing draft edits. |
| Submit or retry | Show the pending state and guard against duplicate submissions. Announce progress through a live status element. | Repeated activation does not create a second booking or charge. |
| Save rejected | Keep the previous confirmed state and editable draft. Identify the failure and offer an applicable retry or correction. | Success appears once confirmation arrives. Retry submits the same intent once. |
| Confirmed | Show the confirmed slot or receipt and announce completion. | Reload and verify the same record from the authoritative store. |
| Cancel | Distinguish abandoning a draft from cancelling a confirmed record. Update availability after cancellation succeeds. | Only the confirmed slot is released. A rejected cancellation retains the booking. |

Use a synthetic fixture with two available slots and one unavailable slot. Test both available choices with a keyboard. Force a failed write, retry, reload, then cancel. Record state and focus at each step. Use a local demo or a payment sandbox for checkout tests. Treat an unknown persistence result as unverified.
