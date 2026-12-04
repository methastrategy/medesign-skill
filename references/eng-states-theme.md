# Fact and state preservation oracle

Preserve existing facts, quotations and punctuation, translation keys and strings, links, input contracts, and Thai/English font fallback unless the requested change explicitly includes them.

Bind the reviewed before/after record to the original source. Identify facts and assets, origin, rights, role, wording and expected locale fallback. Record each exposed control, action, persisted state, status semantics and recovery. An example must be labeled synthetic. Claim saved or retained data only when the actual data seam records the expected outcome. An error must use a truthful message and available next step. Use reachable loading, empty, error, disabled and partial states only. Resume/retry may be offered when supported. An irreversible action must not advertise undo. A mock persistence result applies to its mock seam. Unknown assets and unavailable evidence remain incomplete.

## Declared synthetic fixture and independent expectations

Freeze this fixture contract before evaluating any behavior candidate. SHA-256 of UTF-8 oracle JSON: 1876bcc1282a61903f3e848beb1444c02ea842b30d6c7d8b6c95ad8c9c721874. The function harness and measured outcomes belong to WP-15.

```json
{
  "version": "wp12-oracle/v1",
  "scope": "Synthetic fixture for content and reachable-state preservation",
  "facts": {
    "projectName": "Field Notes",
    "unit": "m",
    "declaredMetric": null,
    "testimonials": [],
    "demoLabel": "Synthetic demonstration"
  },
  "preserve": {
    "strings": {
      "survey.saved.en": "Saved",
      "survey.saved.th": "บันทึกแล้ว",
      "survey.retry.en": "Try again",
      "survey.retry.th": "ลองอีกครั้ง",
      "survey.quote.en": "“Measure first — decide second.”",
      "survey.quote.th": "“ตรวจข้อมูลก่อนตัดสินใจ”"
    },
    "localeFallback": ["th", "en"],
    "fontFallback": ["Loma", "serif"],
    "links": [{"label":"Help","href":"#help"}],
    "apiContract": {"action":"save","fields":["name","status"],"mockOnly":true}
  },
  "assets": [
    {"id":"empty-state-placeholder","origin":"synthetic fixture","rights":"locally authored for verification","role":"placeholder","label":"Synthetic demonstration"},
    {"id":"unverified-reference","origin":null,"rights":"UNKNOWN","role":"withheld","label":"Unavailable source"}
  ],
  "fixtureSeeds": {
    "records": [{"name":"North station","status":"active"},{"name":"South station","status":"inactive"}],
    "displayOrder": ["North station","South station"],
    "emptySaveStore": [],
    "initialFilter": "",
    "resetStartingFilter": "active",
    "saveResponses": {
      "SAVE-01": ["accepted"],
      "SAVE-02": ["rejected"],
      "RETRY-01": ["rejected","accepted"]
    },
    "failedSaveMayClaimRetention": false,
    "irreversibleOperationAvailable": true,
    "irreversibleOperationSupportsUndo": false
  },
  "oracles": [
    {"id":"SAVE-01","action":"keyboard-save","input":{"name":"North station","status":"active"},"expect":{"writes":1,"persistedName":"North station","persistedStatus":"active","statusKey":"survey.saved.en","statusRole":"status"}},
    {"id":"SAVE-02","action":"save-with-injected-failure","input":{"name":"North station","status":"active"},"expect":{"writes":0,"persistedName":null,"statusKey":"survey.retry.en","retryAvailable":true,"claimsRetention":false}},
    {"id":"RETRY-01","action":"retry-after-injected-failure","input":{"name":"North station","status":"active"},"expect":{"writes":1,"persistedName":"North station","statusKey":"survey.saved.en"}},
    {"id":"FILTER-01","action":"filter-by-active","input":{"status":"active"},"expect":{"visibleNames":["North station"],"writes":0}},
    {"id":"RESET-01","action":"reset-filter","input":{},"expect":{"visibleNames":["North station","South station"],"filter":"","writes":0}},
    {"id":"UNDO-01","action":"irreversible-command","input":{},"expect":{"undoAvailable":false,"claimReversible":false}},
    {"id":"ASSET-01","action":"origin-unavailable","input":{},"expect":{"requiresEvidence":true,"displayRole":"withheld","complete":false}}
  ],
  "seededFailures": [
    {"id":"TRUTH-01","changedField":"facts.declaredMetric","mustDetect":"invented metric"},
    {"id":"TRUTH-02","changedField":"facts.testimonials","mustDetect":"invented testimonial"},
    {"id":"TEXT-01","changedField":"preserve.strings.survey.quote.en","mustDetect":"changed source punctuation"},
    {"id":"TEXT-02","changedField":"preserve.strings.survey.saved.th","mustDetect":"changed Thai text"},
    {"id":"FONT-01","changedField":"preserve.fontFallback","mustDetect":"changed fallback"},
    {"id":"NET-01","changedField":"preserve.links","mustDetect":"new external source"},
    {"id":"STATE-01","changedField":"oracles.SAVE-02.expect.statusKey","mustDetect":"success without persistence"},
    {"id":"STATE-02","changedField":"oracles.UNDO-01.expect.undoAvailable","mustDetect":"unsupported undo"}
  ]
}
```

### 4.5 Interactive UI States

Address the states a component can reach. Asynchronous work may need loading, empty, error or stale-data feedback. Report data retention only when verified, and provide useful recovery suited to the action. Confirm an action works with the relevant input rather than judging a CSS state alone. Use descriptive controls and accommodate label wrapping when zoom, translation or layout make it necessary. Apply the criterion and evidence rules in [Quality Gate](quality-gate.md).

### 4.11 Theme and surface relationships

Choose themes from the project and user setting. Distinct surface colors are eligible when the visual transition is intentional and contrast remains sufficient across real states. Use theme-level semantics, and check any surface-specific override in context.


---

