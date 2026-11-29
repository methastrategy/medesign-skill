# UI Styling Guide — Tailwind CSS & shadcn/ui (ME-DESIGN)

Comprehensive guide for creating accessible, customized user interfaces combining shadcn/ui components, Tailwind CSS v4 utilities, and ME-DESIGN craft invariants.

## Reference

- shadcn/ui: https://ui.shadcn.com/llms.txt and https://ui.shadcn.com/docs
- Tailwind CSS: https://tailwindcss.com/docs
- ME-DESIGN Component & Craft Modules: `references/components.md`, `references/modern-craft-invariants.md`, `references/design-core.md`

## When to Use This Skill

Use when:
- Building UI with React-based frameworks (Next.js, Vite, Remix, Astro)
- Implementing accessible components (dialogs, forms, tables, navigation)
- Styling with utility-first CSS approach
- Creating responsive, mobile-first layouts
- Implementing dark mode and theme customization
- Building design systems with consistent tokens
- Generating visual designs, posters, or brand materials
- Rapid prototyping with immediate visual feedback
- Adding complex UI patterns (data tables, charts, command palettes)

## Core Stack

### Component Layer: shadcn/ui
- Pre-built accessible components via Radix UI primitives
- Copy-paste distribution model (components live in your codebase)
- TypeScript-first with full type safety
- Composable primitives for complex UIs
- CLI-based installation and management

### Styling Layer: Tailwind CSS
- Utility-first CSS framework
- Build-time processing with zero runtime overhead
- Mobile-first responsive design
- Consistent design tokens (colors, spacing, typography)
- Automatic dead code elimination

### Visual Design Layer: Canvas
- Museum-quality visual compositions
- Philosophy-driven design approach
- Sophisticated visual communication
- Minimal text, maximum visual impact
- Systematic patterns and refined aesthetics

## Script & CLI Paths

Token export and linting commands run from the ME-DESIGN CLI (no external Python scripts needed for Tailwind v4):
- `npx medesign tokens export --preset <apple|tesla|metha|all> --format tailwind --out <dir>`
- `npx medesign lint <file> --preset <name>`

## Quick Start

### Component + Styling Setup

**Install shadcn/ui with Tailwind:**
```bash
npx shadcn@latest init
```

CLI prompts for framework, TypeScript, paths, and theme preferences. This configures both shadcn/ui and Tailwind CSS.

**Add components:**
```bash
npx shadcn@latest add button card dialog form
```

**Use components with utility styling:**
```tsx
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"

export function Dashboard() {
  return (
    <div className="container mx-auto p-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      <Card className="hover:shadow-lg transition-shadow">
        <CardHeader>
          <CardTitle className="text-2xl font-bold">Analytics</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground">View your metrics</p>
          <Button variant="default" className="w-full">
            View Details
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
```

### Alternative: Tailwind-Only Setup

**Vite projects:**
```bash
npm install -D tailwindcss @tailwindcss/vite
```

```javascript
// vite.config.ts
import tailwindcss from '@tailwindcss/vite'
export default { plugins: [tailwindcss()] }
```

```css
/* src/index.css */
@import "tailwindcss";
```

## Component Library Guide

**Comprehensive component catalog with usage patterns, installation, and composition examples.**

See: `references/components.md` and [shadcn/ui Components](https://ui.shadcn.com/docs/components)

Covers:
- Form & input components (Button, Input, Select, Checkbox, Date Picker, Form validation)
- Layout & navigation (Card, Tabs, Accordion, Navigation Menu)
- Overlays & dialogs (Dialog, Drawer, Popover, Toast, Command)
- Feedback & status (Alert, Progress, Skeleton)
- Display components (Table, Data Table, Avatar, Badge)

## Theme & Customization

**Theme configuration, CSS variables, dark mode implementation, and component customization.**

See: `references/dark-mode.md`, `references/design-core.md`, and [shadcn/ui Theming](https://ui.shadcn.com/docs/theming)

Covers:
- Dark mode setup with `color-scheme: light dark` and semantic tokens
- 2.5-tier CSS variable system (`light-dark()`, `color-mix(in oklch, ...)`)
- Color customization and palettes (avoiding default generic card grids)
- Component variant customization (`border-radius`, borders, typography)
- Contrast-safe CTA foregrounds (`--accent-on-primary`)

## Accessibility Patterns

**ARIA patterns, keyboard navigation, screen reader support, and accessible component usage.**

See: `references/modern-craft-invariants.md` and `references/quality-gate.md`

Covers:
- Radix UI / Base UI accessibility primitives
- Keyboard navigation patterns and `:focus-visible` outlines
- Touch target isolation (`>= 44px` via `.touch-halo`)
- Reduced-motion gates (`@media (prefers-reduced-motion: reduce)`)
- Complete 10-state interactive matrix (loading, empty, error, disabled, overflow)

## Tailwind Utilities & Responsive Design

**Core utility classes, mobile-first breakpoints, container queries, and closed spacing scales.**

See: `references/design-core.md` and [Tailwind CSS Documentation](https://tailwindcss.com/docs)

Covers:
- Layout utilities (Flexbox, Grid, Asymmetric Bento proportions)
- Strict closed spacing scale (`2, 4, 8, 12, 16, 24, 32, 48, 64, 96, 128` px)
- Fluid typography (`clamp()`) and Thai-Latin line-height calibration (`references/typography-thai-latin.md`)
- Dynamic viewport safety (`min-h-[100dvh]`, never raw `100vh`)

## Tailwind v4 Customization & Token Export

**Export ME-DESIGN presets directly to Tailwind v4 `@theme` directives and CSS Custom Properties:**

```bash
# Export Tailwind v4 @theme tokens from built-in presets
npx medesign tokens export --preset metha --format tailwind --out ./src/styles

# Export all formats (tailwind, dtcg, css)
npx medesign tokens export --preset all --format all --out ./tokens
```

Covers:
- `@theme` directive for custom tokens
- Concentric radius math (`max(0px, r_outer - border - pad)`)
- Custom dark surface elevation without heavy in-flow drop shadows

## Visual Design System & Anti-AI Polish

See: `references/ai-tells.md` and `references/argon-design-archetypes.md`

Covers:
- Selecting domain-appropriate archetypes (38 archetypes, 74 brand references)
- Eliminating generic shadcn/Tailwind "AI Slop" (3-card uniform grids, neon glows, em-dashes)

## Best Practices

1. **Component Composition**: Build complex UIs from simple, composable primitives
2. **Utility-First Styling**: Use Tailwind classes directly; extract components only for true repetition
3. **Mobile-First Responsive**: Start with mobile styles, layer responsive variants
4. **Accessibility-First**: Leverage Radix UI primitives, add `:focus-visible` states, use semantic HTML
5. **Design Tokens**: Use consistent closed spacing scale, OKLCH palettes, typography system
6. **Dark Mode Consistency**: Apply semantic dark tokens across all themed elements
7. **Performance**: Leverage automatic CSS purging, animate only `transform` and `opacity`
8. **TypeScript**: Use full type safety for better DX
9. **Visual Hierarchy**: Let composition guide attention, use spacing and color intentionally
10. **Expert Craftsmanship**: Verify components with `npx medesign lint <file>`

## Reference Navigation

**Component & Accessibility Guides**
- `references/components.md` - External registry & component blueprints
- `references/modern-craft-invariants.md` - 11 Optical & HIG engineering invariants
- `references/quality-gate.md` - 4-Tier governance & 10-state contract
- [shadcn/ui Official Docs](https://ui.shadcn.com/docs)

**Styling, Tokens & Typography**
- `references/design-core.md` - Spacing, color & surface discipline
- `references/dark-mode.md` - Dual-mode polarity & dark tokens
- `references/typography-thai-latin.md` - Thai-Latin font calibration
- [Tailwind CSS Docs](https://tailwindcss.com/docs)

**Archetypes & Anti-Slop**
- `references/argon-design-archetypes.md` - 38 domain archetypes
- `references/ai-tells.md` - 44 forbidden AI patterns

**CLI Token Export**
- `npx medesign tokens export --format tailwind` - Generate Tailwind v4 `@theme` tokens
- `npx medesign lint <file>` - Verify accessibility and optical invariants

## Common Patterns

**Form with validation:**
```tsx
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
})

export function LoginForm() {
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "" }
  })

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(console.log)} className="space-y-6">
        <FormField control={form.control} name="email" render={({ field }) => (
          <FormItem>
            <FormLabel>Email</FormLabel>
            <FormControl>
              <Input type="email" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )} />
        <Button type="submit" className="w-full">Sign In</Button>
      </form>
    </Form>
  )
}
```

**Responsive layout with dark mode:**
```tsx
<div className="min-h-screen bg-white dark:bg-gray-900">
  <div className="container mx-auto px-4 py-8">
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
        <CardContent className="p-6">
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
            Content
          </h3>
        </CardContent>
      </Card>
    </div>
  </div>
</div>
```

## Resources

- shadcn/ui Docs: https://ui.shadcn.com
- Tailwind CSS Docs: https://tailwindcss.com
- Radix UI: https://radix-ui.com
- Tailwind UI: https://tailwindui.com
- Headless UI: https://headlessui.com
- v0 (AI UI Generator): https://v0.dev
