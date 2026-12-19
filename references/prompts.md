# medesign-skill prompts

## Master

Inspect the target repository and identify the user, primary task, route, shared controls, token sources, data owner and available tests. Cite paths. State assumptions and propose a short design brief. For an ambiguous new page offer two directions before coding. When immediate implementation is requested, choose one and explain why. Build the smallest complete flow within scope. Reuse semantic tokens, container widths and spacing. Keep form state and server state separate. Check loading, empty, error with retry, success and disabled behavior where applicable. Run the verification checklist below.

## Redesign

Trace the current primary action from screen to handler. Record existing content, navigation, public interfaces, analytics and accessibility behavior. Preserve them unless explicitly in scope. For a polish request fix only the named issue. For a full redesign explain how hierarchy, type, color and layout support the same task. Reuse the shared control and theme before adding variants. Compare before and after at the same widths. Run the checklist below and report regressions.

## Read-only audit

Do not write files, install tools or change settings. Walk the main task using available read-only evidence. Review grouping, alignment, line length, semantic colors, spacing, states, motion, keyboard flow and feedback. For public pages also inspect heading hierarchy, title and image dimensions. Rank blockers before cosmetic issues. For each finding give route or file and line, reproduction, observed versus expected behavior, smallest remedy and retest. Mark source-only predictions as unverified. Apply the checklist without edits and list any blocked checks.

## Verification checklist for each prompt

- At 390 and 1440 CSS pixels test the primary action, long Thai text, English and mixed input such as ค้นหา A12. Check Thai marks, truncation, horizontal overflow and zoom at 200%.
- Use Tab, Shift+Tab, Enter and Escape where supported. Check focus visibility and return, labels, contrast, touch targets and reduced motion.
- Exercise slow loading, no matches and retry without losing the query. Preserve optional inputs. Test rapid resubmit, failed navigation and persisted pageshow. Clear only the busy state created by this action, then verify another submission works. Check for duplicate submissions and visible layout shifts. Report measured timings only when captured under comparable conditions.
- Run applicable existing checks if allowed. Return changed paths, commands, outcomes, screenshots if available and explicit limitations. Never label an unrun check as passed.
