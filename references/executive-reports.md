# Decision brief

## Put the decision on the first page
State the proposed decision, its owner, the decision date and the few figures required to act. Put the figure source and measurement window next to each chart. Use an appendix for the underlying records and definitions.

## Verify the printed file
Export with consistent margins. Check text wrapping, figure labels, clipped tables and page breaks. Keep the call to action and any sign-off fields together whenever possible.

### Print stylesheet starting point

Hide navigation and edit controls in print. Use a semantic table with a header group. Apply keep-together only to short sections that fit on a page.

    @media print {
      .screen-controls { display: none; }
      thead { display: table-header-group; }
      .short-figure { break-inside: avoid; }
      h2 { break-after: avoid; }
    }

In the exported PDF, inspect the first page, a table that crosses a page boundary and the final sign-off. Check repeated headers, clipped labels, document title and the reading order of selectable text.
