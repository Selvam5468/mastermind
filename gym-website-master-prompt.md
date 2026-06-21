# 🏋️ FITNESS STUDIO WEBSITE — MASTER PROMPT
### (Copy this whole thing into Claude Code, Cursor, v0, or use it with me directly to build the site)

---

## 1. CREATIVE DIRECTION (the "why this isn't a template" part)

Most gym sites look the same: dark hero photo, "JOIN NOW" button, 3 pricing cards, stock photo of abs. We are **not** doing that.

**Concept:** The site feels like walking through a high-end studio at night — moody, kinetic, glowing. Every section transforms as you scroll instead of just "appearing." The UI should feel **alive and physical**, like the gym itself: tension, release, momentum, impact.

**Mood words to design around:** kinetic energy, dark glass, neon pulse, raw concrete, controlled chaos, momentum, breath/heartbeat rhythm.

---

## 2. VISUAL IDENTITY

**Color System**
- Background: near-black `#0A0A0C` with subtle noise/grain texture overlay (never flat black)
- Glass surfaces: `rgba(255,255,255,0.06)` fill, `backdrop-filter: blur(20px)`, 1px border `rgba(255,255,255,0.12)`
- Accent (pick ONE, not a rainbow): electric lime `#D4FF3D`, or molten orange `#FF4D1C`, or volt blue `#3DFFE0`
- Text: off-white `#F5F5F0` (never pure white — too flat against glass)

**Typography**
- Display headings: a condensed, heavy grotesk (e.g. Druk, Anton, or Archivo Black) — huge, tight tracking, almost shouting
- Body: a clean geometric sans (Inter, General Sans) at generous line-height for contrast against the loud headlines
- Use **kinetic type**: headlines that split into characters and animate in on scroll (stagger, skew, blur-to-focus)

**Glassmorphism rules (so it doesn't look default)**
- Never use glass on a plain background — always place glass cards over a moving gradient, video, or 3D scene so the blur has something to distort
- Add a 1px inner highlight (top edge lighter) to fake light hitting glass
- Vary blur intensity by depth: foreground cards = less blur (12px), background panels = more blur (30px) — this fakes depth of field

---

## 3. TECH STACK

```
Framework: Next.js (React) + TypeScript
Styling: Tailwind CSS
Scroll engine: Lenis (smooth scroll) + GSAP ScrollTrigger (scroll-linked animation)
3D: React Three Fiber + drei (for hero 3D objects / particle fields)
Micro-interactions: Framer Motion (hover states, page transitions, magnetic buttons)
Fonts: next/font with a condensed display + geometric sans
```

This combo is the current standard for award-site-grade ("Awwwards style") motion sites — it's the right level of "unique" without being unstable.

---

## 4. SITE ARCHITECTURE (non-linear scroll narrative, not the usual stack)

Instead of Hero → About → Services → Pricing → Footer in equal-height blocks, structure it as **one continuous scroll-driven scene** with pinned sections:

1. **Intro / Hero** — full viewport, pinned while a 3D particle field or wireframe figure reacts to scroll/mouse. Headline types itself in or shatters into place.
2. **Manifesto strip** — a horizontally-scrolling marquee of short, aggressive statements ("NO SHORTCUTS." "BUILT, NOT BORN.") that moves opposite to scroll direction (parallax skew).
3. **Programs** — a **horizontal scroll-jacked gallery** (vertical scroll converted to horizontal movement via GSAP) showing each class/program as a large glass card with a short looping video background.
4. **The Space** — pinned section where a 3D model of the gym layout or equipment rotates as you scroll, with glass info-tags pinned to hotspots (like a product configurator).
5. **Coaches** — glass profile cards with a 3D tilt-on-hover effect (mouse-tracked rotateX/rotateY), photo desaturated until hovered.
6. **Transformations** — scroll-scrubbed before/after image reveal (image wipe tied directly to scroll position, not a click slider).
7. **Pricing** — 3 glass cards floating at different depths/parallax speeds, center one slightly larger and closer to camera (z-translate) to imply "recommended."
8. **Testimonials** — 3D carousel (cards arranged in a ring, rotates on drag/scroll).
9. **CTA / Join** — full-bleed section, ambient glowing orb (3D, follows cursor) behind a glass-panel signup form.
10. **Footer** — minimal, glass nav bar that's been sticky-pinned the whole site reappears here fully expanded.

---

## 5. GLOBAL MOTION SYSTEM (apply everywhere, not per-section)

- **Custom cursor**: a small dot + lagging outer ring; ring scales up and goes accent-color on hoverable elements
- **Magnetic buttons**: buttons pull slightly toward the cursor within a radius (Framer Motion spring)
- **Scroll progress**: thin accent-colored bar pinned to one viewport edge, fills as user scrolls
- **Section transitions**: outgoing section scales down + blurs slightly as incoming section slides/scales up — never a flat cut
- **Reveal pattern**: text reveals via clip-path wipe (not fade); images reveal via scale-down-from-110%-to-100% + slight blur-to-sharp
- **Idle motion**: nothing should sit perfectly still — glass cards drift 2-4px on a slow sine loop, glow orbs pulse subtly, even at rest

---

## 6. THE ACTUAL MASTER PROMPT (paste this part into an AI coding tool)

```
Build a single-page fitness studio website with the following requirements:

BRAND: [INSERT STUDIO NAME] — a premium strength & conditioning studio.
TONE: dark, kinetic, high-end. Not a generic gym template.

STACK: Next.js + TypeScript + Tailwind CSS + Framer Motion + GSAP (with
ScrollTrigger) + Lenis for smooth scroll + React Three Fiber for 3D elements.

DESIGN SYSTEM:
- Background #0A0A0C with subtle grain/noise overlay
- Accent color: [PICK: lime #D4FF3D / orange #FF4D1C / cyan #3DFFE0]
- Text color #F5F5F0
- Glassmorphic cards: bg rgba(255,255,255,0.06), backdrop-blur 20px,
  1px border rgba(255,255,255,0.12), subtle top inner highlight
- Display font: condensed heavy grotesk for headlines (huge, tight tracking)
- Body font: geometric sans, generous line-height

SECTIONS (in order, each scroll-pinned where noted):
1. Hero — pinned, full viewport, 3D particle field (React Three Fiber)
   reacting to scroll/mouse, headline animates in character-by-character.
2. Manifesto marquee — horizontal auto-scrolling strip of short bold
   statements, parallax-skewed opposite to scroll direction.
3. Programs — horizontal scroll-jacked gallery (GSAP ScrollTrigger
   converts vertical scroll to horizontal translateX) of glass cards,
   each with a looping muted background video.
4. The Space — pinned 3D model/scene that rotates with scroll, glass
   info-tag callouts pinned to hotspots.
5. Coaches — grid of glass profile cards with mouse-tracked 3D tilt
   (rotateX/rotateY on hover), grayscale-to-color image transition.
6. Transformations — before/after image reveal scrubbed directly by
   scroll position (not click-based).
7. Pricing — 3 glass cards at staggered parallax depths, center plan
   visually elevated (larger scale, closer z-depth).
8. Testimonials — 3D ring carousel, draggable/scroll-controlled rotation.
9. CTA — full-bleed section with a cursor-following glow orb (3D) behind
   a glass signup form.
10. Footer — minimal, expands from the sticky glass nav used site-wide.

GLOBAL INTERACTIONS:
- Custom cursor: dot + lagging ring, ring grows and changes color on
  hover over interactive elements.
- Magnetic buttons: buttons shift toward cursor within ~40px radius.
- Scroll progress bar pinned to one screen edge.
- All section transitions use scale+blur, never a hard cut.
- Text reveals via clip-path wipe; images reveal via scale+blur-to-sharp.
- Idle elements have slow continuous drift/pulse — nothing fully static.

Make it fully responsive, with the 3D/heavy-motion elements gracefully
degraded (simpler 2D parallax) on mobile for performance. Optimize for
60fps scroll — use will-change and transform-based animation only,
avoid animating layout properties.
```

---

## 7. NEXT STEP

This is the full creative + technical brief. Whenever you're ready, I can start actually building this — section by section, starting with the hero (3D particle field + kinetic type) — directly here, or you can hand the prompt block in Section 6 to another tool.
