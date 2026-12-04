# Choosing a component from the project

Follow the screen's wrapper import to its primitive. Check package.json, the lockfile and the wrapper's exports. For shadcn, use components.json to locate the code. A repository may use both Base UI and Radix, so check the specific wrapper before choosing props or slot behavior.

| Finding | Next action |
| --- | --- |
| Existing wrapper supports the interaction | Reuse it and preserve tokens and state ownership. |
| Wrapper needs a small local addition | Check the installed primitive's API and use its conventions for labels, focus, controlled values and disabled states. |
| API or version is unclear | Inspect installed types or use a native control that meets the interaction. |

For a dialog, exercise keyboard open, initial focus, Escape, focus restoration and the accessible name. For selection, check an unavailable option, keyboard choice and the submitted value.
