# Interface verification

## Separate the checks
Observe real information, keyboard order, visible focus, and accessible names. Exercise the primary task, error recovery, empty state and cancellation. Repeat the important path at the narrow and wide breakpoints. Verify what actually persists when a write fails or a page reloads.

## Render, review, revise

For a UI implementation, open its real local route in an authorized, isolated browser after the first working build. Use installed tools and a disposable browser context. Exercise the normal entry point and primary user task at a narrow and a wide viewport (start with 390 and 1280 CSS px). Check labels and values, focus visibility and keyboard order, overflow, and relevant empty or error states. Use screenshots for visible layout and DOM or interaction evidence for functionality. A source-only pass cannot establish rendered behavior.

Review the rendered page against the user's goal and the existing design system. Look for weak hierarchy, repeated visual patterns, decorative labels, unsupported copy, illegible chart labels and clipped content. Keep intentional patterns with a reason. Prioritize broken behavior, data integrity and accessibility over visual polish. In an authorized implementation, fix material findings within the current scope and repeat affected checks on the final build. Preserve working behaviors, source data and existing constraints. A clean first render can pass without a cosmetic change. For read-only review, record findings for the owner.

If an authorized isolated browser cannot run, perform available static or manual checks, record rendered checks as NOT_RUN with the reason, and preserve the implementation. Do not install a browser, reopen quarantined CLI browser commands, or create a new tool integration just to satisfy the gate.

## Report evidence
Record the tested build, viewport, input and actual result. Report static lint independently from rendered behavior. Record static checking, rendered behavior and design judgment as distinct results. Mark each applicable check PASS, FAIL or NOT_RUN and include the final entry point and any issue that remains. Summarize remaining defects and give the location of each relevant finding.
