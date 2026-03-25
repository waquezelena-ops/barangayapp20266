```markdown
# Design System Specification: The Civic Sentinel

## 1. Overview & Creative North Star: "The Digital Concierge"
This design system moves away from the sterile, bureaucratic aesthetic typically associated with government or community apps. Our Creative North Star is **The Digital Concierge**: an interface that feels authoritative yet approachable, blending the high-end editorial feel of a premium news outlet with the functional clarity of a modern financial tool.

Instead of a rigid grid of boxes, we utilize **Intentional Asymmetry** and **Tonal Depth**. By breaking the "template" look through varying card heights, overlapping typography, and generous negative space, we create a sense of movement and "breathing room" that reduces cognitive load for residents of all ages.

## 2. Color Theory & Surface Philosophy
The palette is rooted in deep, trustworthy blues but elevated through a sophisticated layering system.

### The "No-Line" Rule
**Explicit Instruction:** Use of 1px solid borders for sectioning is strictly prohibited. Physical boundaries must be defined solely through background color shifts or subtle tonal transitions. For example, a `surface-container-low` section sitting on a `background` provides all the separation the eye needs without the visual "noise" of a line.

### Surface Hierarchy & Nesting
Treat the UI as a series of physical layers—stacked sheets of fine paper.
- **Base Layer:** `background` (#f8f9fb)
- **Secondary Content:** `surface-container-low` (#f3f4f6)
- **Interactive Cards:** `surface-container-lowest` (#ffffff)
- **Prominent Overlays:** `surface-bright` (#f8f9fb) with Glassmorphism.

### The "Glass & Gradient" Rule
To move beyond a "flat" app feel, use **Glassmorphism** for floating elements (like a bottom navigation bar or an SOS trigger).
- **Formula:** `surface-container-lowest` at 80% opacity + 15px Backdrop Blur.
- **Signature Texture:** Use a subtle linear gradient (from `primary` #00236f to `primary-container` #1e3a8a) for main CTAs to provide a "soul" and depth that a flat hex code cannot achieve.

## 3. Typography: The Editorial Voice
We use **Inter** as our typographic backbone. It is chosen for its exceptional legibility at small sizes (essential for older residents) and its modern, neutral tone.

| Role | Token | Size | Tracking | Weight | Usage |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Display** | `display-md` | 2.75rem | -0.02em | 700 | Large impact stats in Analytics Hub. |
| **Headline** | `headline-sm` | 1.5rem | -0.01em | 600 | Page titles and major section headers. |
| **Title** | `title-md` | 1.125rem | 0 | 600 | Card titles and list headers. |
| **Body** | `body-lg` | 1.0rem | 0 | 400 | General reading and resident info. |
| **Label** | `label-md` | 0.75rem | +0.05em | 500 | All-caps metadata or tag labels. |

**Editorial Contrast:** Pair a `display-md` number with a `label-md` descriptor to create a clear visual hierarchy that feels "designed" rather than "inputted."

## 4. Elevation & Depth: Tonal Layering
Traditional drop shadows are often messy. We use **Ambient Shadows** and **Tonal Stacking** to create a premium feel.

- **The Layering Principle:** Place a `surface-container-lowest` card on top of a `surface-container-low` background. This creates a soft, natural lift without needing any CSS box-shadow.
- **Ambient Shadows:** When a floating effect is required (e.g., an SOS button), use an extra-diffused shadow: `offset: 0, 8; blur: 24; color: on-surface (8% opacity)`.
- **The "Ghost Border" Fallback:** If a border is required for accessibility in high-glare environments, use the `outline-variant` token at **15% opacity**. High-contrast, 100% opaque borders are forbidden.

## 5. Components & Interaction Patterns

### Buttons
- **Primary:** Gradient fill (`primary` to `primary-container`), `xl` roundedness (0.75rem). Use `on-primary` (#ffffff) for text.
- **Secondary:** `surface-container-high` background with `on-surface-variant` text. No border.
- **SOS Variant:** `tertiary` (#5c0008) background with a pulse animation to signify urgency.

### Cards & Lists
- **Rule:** Forbid divider lines. Use `spacing.6` (1.5rem) of vertical white space to separate list items.
- **Analytics Cards:** Use `surface-container-lowest` with a subtle `primary` tint (2% opacity) to signify data-rich areas. 
- **User Directory:** List items should use `surface-container-low` for the "hover/pressed" state rather than an outline.

### Specialized Components
- **The Vitality Chart:** For the Analytics Hub, use `secondary` (#006c49) for positive growth and `error` (#ba1a1a) for decline. Lines should be 3px thick with rounded caps to maintain the "Modern" feel.
- **Status Chips:** High-contrast `secondary-container` (#6cf8bb) with `on-secondary-container` (#00714d) text for "Verified" residents.

## 6. Do’s and Don’ts

### Do:
- **Use "Signature Whitespace":** Lean into the `spacing.10` and `spacing.12` tokens for page margins. Luxury is defined by the space you don't use.
- **Prioritize Tonal Contrast:** Ensure that text on colored backgrounds always uses the designated `on-` tokens (e.g., `on-primary-container`) to meet WCAG AA standards.
- **Animate Transitions:** Use subtle "fade-and-slide" transitions (200ms) when opening cards to mimic the feeling of physical paper moving.

### Don't:
- **Don't use pure black:** Use `on-background` (#191c1e) for text to maintain a sophisticated, soft-ink look.
- **Don't use 1px dividers:** They clutter the UI. If you feel you need a line, you likely need more whitespace or a subtle background color shift.
- **Don't cram data:** In the Analytics Hub, use one card per metric. Do not attempt to fit three charts in one horizontal row on mobile.

---
*This design system is a living document intended for React Native/Expo development. All spacing and sizing must strictly adhere to the provided JSON scales to ensure a cohesive "Digital Concierge" experience.*```