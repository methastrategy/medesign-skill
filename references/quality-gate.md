# Quality gate and rule authority

This reference is the current quality policy for meDesign. The `RUL` and `RC` identifiers retain CP05.2 lineage. They describe policy and evidence. `MD` identifiers identify existing static detectors. Existing static results, exit codes, severity and the legacy Q diagnostic continue to follow the result-floor contract. Rendered quality claims require their own measured evidence.

## Apply the relevant criterion

Declare the subject, enabled features, target standard and level, interaction state, platform and fit for the user's task. Record whether each proposed check applies and which evidence supports the decision. Cite the criterion and fact for any exception. If applicability or required evidence remains uncertain, record an incomplete outcome with the reason. Use `FAIL` for a confirmed required violation. Use a reasoned `N/A` for an affirmatively out-of-scope criterion. A conformance claim needs evidence across the declared scope. Static detections, screenshots and stylistic observations each retain their own evidence limits.

- **Contrast and visual cues** WCAG 2.2 AA SC 1.4.3 requires an unrounded ratio of at least 4.5:1 for regular text and 3:1 for large text. Large text is generally at least 18 pt regular or 14 pt bold, equivalent to 24 CSS px or roughly 18.67 CSS px respectively. Apply incidental and logotype exceptions and comparable sizes for other scripts. Measure actual foreground and background in applicable states and themes. If gradient, image or alpha composition cannot be resolved, record unverified coverage. Apply SC 1.4.11 independently for visual information needed to identify components, states or graphical objects. Check at least 3:1 against adjacent colors and document inactive controls, unchanged user-agent visuals or essential graphics where exempt. Convey information in a way that does not depend on color alone for SC 1.4.1 (`RC01.02`, `RC07.02`, `RC13.01`–`RC13.02`). [Contrast (Minimum)](https://www.w3.org/TR/WCAG22/#contrast-minimum) · [Large scale](https://www.w3.org/TR/WCAG22/#dfn-large-scale) · [Non-text Contrast](https://www.w3.org/TR/WCAG22/#non-text-contrast) · [Use of Color](https://www.w3.org/TR/WCAG22/#use-of-color)
- **Keyboard and targets** Exercise keyboard functionality, meaningful reading and focus order, visible focus, and whether author-created content entirely hides the focused item. Native focus can supply the evidence. WCAG 2.2 AA SC 2.5.8 uses 24 × 24 CSS px and recognizes spacing, equivalent control, inline, user-agent control and essential exceptions. For spacing, center a circle of 24 CSS px diameter on each undersized target. It must avoid intersecting any other target or the circle of any other undersized target. Check single-pointer alternatives for applicable dragging interactions. A 44 × 44 CSS px target is an internal enhancement where appropriate and the size threshold of AAA SC 2.5.5 (`RC13.03`, `RC19.01`, `RC23.01`, `RC25.01`, `RC26.02`). [Keyboard](https://www.w3.org/TR/WCAG22/#keyboard) · [Meaningful Sequence](https://www.w3.org/TR/WCAG22/#meaningful-sequence) · [Focus Order](https://www.w3.org/TR/WCAG22/#focus-order) · [Focus Visible](https://www.w3.org/TR/WCAG22/#focus-visible) · [Focus Not Obscured (Minimum)](https://www.w3.org/TR/WCAG22/#focus-not-obscured-minimum) · [Dragging Movements](https://www.w3.org/TR/WCAG22/#dragging-movements) · [Target Size (Minimum)](https://www.w3.org/TR/WCAG22/#target-size-minimum) · [Target Size (Enhanced)](https://www.w3.org/TR/WCAG22/#target-size-enhanced)
- **Resize and reflow** Exercise an actual 200% text resize and check for loss of content or functionality, allowing the criterion's captions and images-of-text exceptions. Test vertically scrolling content at an equivalent width of 320 CSS px and horizontally scrolling content at an equivalent height of 256 CSS px. Scope two-dimensional exceptions to content that needs that layout for meaning or use. Check nested clipping, language-specific glyph coverage and RTL independently. [Resize Text](https://www.w3.org/TR/WCAG22/#resize-text) · [Reflow](https://www.w3.org/TR/WCAG22/#reflow)
- **Motion** Verify applicable pause, stop or hide behavior for automatically moving or updating content and the criterion's time and essential-content conditions. Check flash against the applicable criterion. For interaction animation, honor reduced motion as an internal default and cite AAA SC 2.3.3 only when that claim is in scope. Verify interruption and completion in the affected interaction. [Pause, Stop, Hide](https://www.w3.org/TR/WCAG22/#pause-stop-hide) · [Three Flashes or Below Threshold](https://www.w3.org/TR/WCAG22/#three-flashes-or-below-threshold) · [Animation from Interactions](https://www.w3.org/TR/WCAG22/#animation-from-interactions)
- **Spacing and status** Exercise applicable WCAG text spacing overrides at line height 1.5, paragraph spacing 2, letter spacing 0.12 and word spacing 0.16 times the font size. Confirm content and actions remain available, considering script-specific spacing properties. Verify relevant status messages can be programmatically announced without shifting focus (`RC09.03`, `RC11.02`, `RC14.03`). [Text Spacing](https://www.w3.org/TR/WCAG22/#text-spacing) · [Status Messages](https://www.w3.org/TR/WCAG22/#status-messages)

## Contextual review rubric

Judge typography by actual language coverage, readable scale, brand and rationale. Validate Thai glyphs, measured line boxes and clipping with the chosen font. Judge numeric comparison by aligned decimal or figure columns using measured geometry. Proportional tabular figures can meet that need. Let equivalent content share dimensions and hierarchy. Allow intentional contrast in material or palettes when requirements still hold. Ground motion, feedback and state design in actual triggers and user tasks. Capture the observed behavior and rendered evidence before making a quality claim.

| Review case | Evidence to assess | Policy decision |
|---|---|---|
| Equal cards for equally weighted options | Comparison task, label hierarchy and keyboard order | Eligible as a deliberate design |
| Luxury serif or Inter brand typography | Brand authority, legibility and actual script coverage | Eligible when the evidence supports the task |
| Dense GIS table | Aligned comparable values, usable controls and scoped overflow exception | Eligible where density aids the workflow |
| Frequent interaction with no animation | Prompt state feedback and a reliable keyboard path | Eligible as a deliberate design |
| Brand asks for lower contrast on required text | Applicable criterion and measured ratio | Required violation fails regardless of preference |
| Stale policy or uncertain applicability | Version and missing evidence recorded | Incomplete pending authoritative evidence |

## CP05.2 lineage and evidence ownership

| Policy | Original groups | Current authority and evidence | Static detector linkage |
|---|---|---|---|
| RC01 | RUL-01, RUL-20, RUL-21, RUL-22, RUL-35 | Contextual color, type, material and brand review | None |
| RC02 | RUL-02, RUL-06 | Geometry and token review using task/platform context | MD103 advisory |
| RC03 | RUL-03, RUL-31 | Actual font metrics, glyphs and rendered legibility | None |
| RC04 | RUL-04 | Alignment by rendered comparison, using proportional or monospaced figures as appropriate | None |
| RC05 | RUL-05, RUL-17, RUL-18, RUL-19, RUL-34 | Layout, density, scale and copy dials are optional starting points | None |
| RC06 | RUL-07 | Evaluate theme and scrollbar behavior on supported platforms | None |
| RC07 | RUL-08 | Measure actual semantic foreground/background pairs under the applicable standard | None |
| RC08 | RUL-09 | Trace measured style invalidation before performance conclusions | None |
| RC09 | RUL-10, RUL-12, RUL-38 | Reachable states, actual actions and honest confirmation of persistence or recovery | MD004 static signal |
| RC10 | RUL-11 | Evaluate loading for the observed latency and geometry | None |
| RC11 | RUL-13 | Verify content access with real overflow or disclosure | MD104 related static signal |
| RC12 | RUL-14 | Qualitative review techniques and optional comparative analysis | None |
| RC13 | RUL-15 | Apply the criterion-specific contrast and target rules above | MD001/003/005 related static signals |
| RC14 | RUL-16 | Verify resize and reflow in the declared rendered states | MD104 related static signal |
| RC15 | RUL-23, RUL-24, RUL-25, RUL-26 | Check provenance and source fidelity. Use labeled synthetic data and contextual editorial guidance | MD201 advisory and rule-local |
| RC16 | RUL-27 | Judge hierarchy based on the user's task, including equivalent priorities and meaningful tables | MD101/105 advisory |
| RC17 | RUL-28 | Apply motion policy and test the affected interaction | MD002 static signal |
| RC18 | RUL-29 | Require a device-bound trace for measured performance | None |
| RC19 | RUL-30 | Verify physical hit region and interaction behavior | MD003/106 static signals |
| RC20 | RUL-32, RUL-33 | Evaluate feature support, fallbacks and safe-area behavior in the target environment | MD104/106 related signals |
| RC21 | RUL-36 | Resolve project identity and compatible APIs through canonical routing | None |
| RC22 | RUL-37 | Choose polish scope from project constraints and observed priorities | None |
| RC23 | — | Verify focus with actual keyboard and forced-color evidence where applicable | MD001/005 static patterns |
| RC24 | — | Verify behavior of the relevant motion, not only a media query in source | MD002 static pattern |
| RC25 | — | Verify action and target outcomes via paired assertion | MD003/004 static patterns |
| RC26 | — | Review syntax heuristics in context and probe actual behavior | MD102/104/105 advisories |
| RC27 | — | Separate static, rendered and human evidence. Q is a static diagnostic | Existing result floor and browser evidence |
| RC28 | — | Verify token format and standards claims using their named versions and applicable checks | Exporter outside this work package |

## Atomic policy locators

Use these locators with the owner-held CP05.2 Rule Governance Matrix, §2, BL-002. The letter and force preserve the planning source distinctions. An internal conditional target becomes binding only within explicitly adopted scope.

| Policy | Clause type and force |
|---|---|
| RC01 | RC01.01 V MAY/advisory, RC01.02 S MUST/required |
| RC02 | RC02.01 P SHOULD/advisory, RC02.02 H SHOULD/advisory |
| RC03 | RC03.01 P SHOULD/advisory, RC03.02 H SHOULD/advisory |
| RC04 | RC04.01 H SHOULD/advisory |
| RC05 | RC05.01 V MAY/advisory, RC05.02 P SHOULD/advisory |
| RC06 | RC06.01 V MAY/advisory, RC06.02 P SHOULD/advisory |
| RC07 | RC07.01 P SHOULD/advisory, RC07.02 S MUST/required |
| RC08 | RC08.01 H SHOULD/advisory |
| RC09 | RC09.01 P SHOULD/advisory, RC09.02 I MUST/blocking, RC09.03 S MUST/required, RC09.04 H SHOULD/advisory |
| RC10 | RC10.01 H SHOULD/advisory, RC10.02 T SHOULD/conditional |
| RC11 | RC11.01 P SHOULD/advisory, RC11.02 S MUST/required |
| RC12 | RC12.01 H SHOULD/advisory |
| RC13 | RC13.01 S MUST/required, RC13.02 S MUST/required, RC13.03 S MUST/required, RC13.04 T SHOULD/conditional, RC13.05 T SHOULD/conditional |
| RC14 | RC14.01 S MUST/required, RC14.02 S MUST/required, RC14.03 S MUST/required, RC14.04 P SHOULD/advisory |
| RC15 | RC15.01 I MUST/blocking, RC15.02 V MAY/advisory |
| RC16 | RC16.01 P SHOULD/advisory |
| RC17 | RC17.01 P SHOULD/advisory, RC17.02 T SHOULD/conditional, RC17.03 S MUST/required, RC17.04 S MUST/required |
| RC18 | RC18.01 H SHOULD/advisory |
| RC19 | RC19.01 S MUST/required, RC19.02 H SHOULD/advisory |
| RC20 | RC20.01 P SHOULD/advisory, RC20.02 H SHOULD/advisory |
| RC21 | RC21.01 P SHOULD/advisory, RC21.02 I MUST/blocking |
| RC22 | RC22.01 P SHOULD/advisory, RC22.02 V MAY/advisory |
| RC23 | RC23.01 S MUST/required, RC23.02 H SHOULD/advisory |
| RC24 | RC24.01 H SHOULD/advisory |
| RC25 | RC25.01 S MUST/required, RC25.02 I MUST/blocking, RC25.03 H SHOULD/advisory |
| RC26 | RC26.01 H SHOULD/advisory, RC26.02 S MUST/required |
| RC27 | RC27.01 I MUST/blocking, RC27.02 I MUST/blocking |
| RC28 | RC28.01 T MUST/conditional |
