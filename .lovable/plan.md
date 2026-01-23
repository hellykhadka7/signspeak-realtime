
# Landing Page Implementation Plan

## Overview
Add a premium "Liquid Glass" style landing page at the root route (`/`) and move the current dashboard to `/app`. The "Get Started" button on the landing page will navigate users to the dashboard.

## Route Structure
```text
/      -> Landing Page (new)
/app   -> Dashboard (current Index page)
```

## Implementation Steps

### Step 1: Rename Current Dashboard
**File:** `src/pages/Index.tsx` -> `src/pages/Dashboard.tsx`
- Rename the file from `Index.tsx` to `Dashboard.tsx`
- Update the component name from `Index` to `Dashboard`
- Keep all existing functionality intact

### Step 2: Create Landing Page
**New File:** `src/pages/Landing.tsx`

The landing page will include these sections matching the "Liquid Glass Digital Agency" aesthetic:

**Navigation Bar**
- Logo with "SignLang AI" branding (Hand icon)
- Nav links: Features, How It Works, About (smooth scroll anchors)
- "Get Started" button navigating to `/app`
- Glassmorphism styling with backdrop blur

**Hero Section**
- Large animated headline: "Break Language Barriers with AI"
- Subheadline: "Real-time sign language recognition powered by advanced AI"
- Primary CTA: "Get Started" button linking to `/app`
- Secondary CTA: "Learn More" anchor link
- Floating liquid glass dashboard preview mockup
- Animated gradient orbs in background

**Features Section**
- Section heading: "Why Choose SignLang AI?"
- 4 feature cards with glassmorphism styling:
  1. Real-time Recognition - instant gesture detection
  2. High Accuracy - AI-powered predictions
  3. Easy to Use - simple webcam setup
  4. Accessibility First - breaking communication barriers
- Icons from lucide-react
- Hover effects with glow

**How It Works Section**
- 3-step numbered process with connecting lines:
  1. Enable Camera - Grant webcam access
  2. Show Sign Language - Make hand gestures
  3. See Translation - Read detected characters
- Animated entry using framer-motion

**Final CTA Section**
- Gradient glass card
- Heading: "Ready to Start Recognizing?"
- Large "Launch App" button linking to `/app`

**Footer**
- Copyright text
- Social links (GitHub)
- Consistent with existing footer styling

### Step 3: Update Router Configuration
**File:** `src/App.tsx`

Update imports and routes:
```text
- Import Landing from "./pages/Landing"
- Import Dashboard from "./pages/Dashboard"
- Route "/" renders <Landing />
- Route "/app" renders <Dashboard />
- Keep NotFound route for 404
```

## Technical Details

### Styling Approach
- Reuse all existing CSS variables from `index.css`
- Use `.glass-card` class for glassmorphism panels
- Leverage `--gradient-page`, `--shadow-neon`, `--shadow-card` variables
- Use framer-motion for staggered entrance animations
- Existing cursor glow effect will work automatically
- Inter font family (already configured)

### New CSS Classes (added to `index.css`)
```css
.glass-nav {
  /* Navigation bar glassmorphism */
  background: hsl(var(--card) / 0.35);
  backdrop-filter: blur(20px);
  border-bottom: 1px solid hsl(var(--primary) / 0.15);
}

.hero-orb {
  /* Animated gradient orbs */
  position: absolute;
  border-radius: 50%;
  filter: blur(60px);
  animation: float 8s ease-in-out infinite;
}

@keyframes float {
  0%, 100% { transform: translateY(0) scale(1); }
  50% { transform: translateY(-20px) scale(1.05); }
}

.step-connector {
  /* Connecting lines between steps */
  background: linear-gradient(to right, hsl(var(--primary) / 0.3), transparent);
}
```

### Dependencies
No new packages needed - uses existing:
- framer-motion (animations)
- react-router-dom (navigation via Link component)
- lucide-react (icons: Hand, Camera, Type, Zap, Shield, etc.)
- Tailwind CSS (styling)

### Navigation Integration
- Use `Link` component from react-router-dom for all navigation
- Smooth scroll for anchor links within the page using `scrollIntoView`
- All navigation stays within the same SPA (same domain)

## File Summary

| File | Action | Description |
|------|--------|-------------|
| `src/pages/Index.tsx` | Rename | Rename to `Dashboard.tsx` |
| `src/pages/Dashboard.tsx` | Modified | Update component name |
| `src/pages/Landing.tsx` | Create | New landing page with all sections |
| `src/App.tsx` | Modify | Update imports and routes |
| `src/index.css` | Modify | Add new utility classes for landing page |

## Visual Design Elements
- Animated gradient background (existing, will be visible)
- Multiple floating gradient orbs with blur effects
- Glassmorphism cards with frosted glass effect
- Neon cyan/purple accent colors matching existing theme
- Cursor glow interaction (existing global effect)
- Smooth 60fps animations with framer-motion
- Responsive layout (mobile, tablet, desktop)
