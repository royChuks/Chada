# Chada Onboarding — Screen-by-Screen Breakdown

## User Flow Diagram

```
┌─────────────┐
│   Splash    │ (2s auto)
│  Logo +     │
│  Tagline    │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│ Welcome 1   │ "Learn Together"
│  🤝         │
└──────┬──────┘
       │ Next/Skip
       ▼
┌─────────────┐
│ Welcome 2   │ "Share & Grow"
│  🚀         │
└──────┬──────┘
       │ Next/Skip
       ▼
┌─────────────┐
│ Welcome 3   │ "Track Progress"
│  📈         │
└──────┬──────┘
       │ Get Started
       ▼
┌─────────────┐
│   Signup    │ Name, Email, Password, Track
│  📝         │
└──────┬──────┘
       │ Continue
       ▼
┌─────────────┐
│  Profile    │ Photo, Bio, Focus Area
│  Setup      │
└──────┬──────┘
       │ Complete/Skip
       ▼
┌─────────────┐
│  Main App   │ Home, Tracks, Feed, Messages, Profile
│  🏠         │
└─────────────┘
```

---

## Screen 1: SplashScreen

### Purpose
First impression — establish brand identity instantly.

### Layout
```
┌────────────────────────────┐
│                            │
│                            │
│         ┌────────┐         │
│         │   🎓   │         │ ← Logo (120x120, rounded)
│         └────────┘         │
│                            │
│          Chada             │ ← App name (48px, bold, white)
│                            │
│    LEARN. BUILD. GROW.     │ ← Tagline (uppercase, mint, letterspaced)
│                            │
│                            │
└────────────────────────────┘
```

### Visual Hierarchy
1. Logo icon (emoji in rounded square)
2. App name "Chada" — largest text
3. Tagline — smaller, colored accent

### Animations
- Logo fades in + scales from 0.8 → 1.0
- Text appears after logo settles

### Behavior
- Auto-advances to Welcome 1 after 2 seconds
- No user interaction required

### Component
- `SplashScreen.tsx`

---

## Screen 2: WelcomeSlide1 — "Learn Together"

### Purpose
Communicate core value: community learning.

### Layout
```
┌────────────────────────────┐
│                            │
│         ┌────────┐         │
│         │   🤝   │         │ ← Icon (160x160, light bg)
│         └────────┘         │
│                            │
│       Learn Together       │ ← Title (32px, bold, white)
│                            │
│  Join a community of       │ ← Subtitle (15px, gray, centered)
│  learners mastering...     │
│                            │
│        ● ○ ○               │ ← Progress dots
│                            │
│     ┌────────────┐         │
│     │   Next     │         │ ← CTA button (mint, full-width)
│     └────────────┘         │
│                            │
│         Skip               │ ← Skip link (gray, subtle)
│                            │
└────────────────────────────┘
```

### Content
- **Title**: Learn Together
- **Subtitle**: Join a community of learners mastering social media marketing, content writing, and software development.

### CTAs
- **Primary**: "Next" → advances to Welcome 2
- **Secondary**: "Skip" → jumps to Signup

### Component
- `WelcomeSlide1.tsx` → uses `OnboardingSlideScreen.tsx`

---

## Screen 3: WelcomeSlide2 — "Share & Grow"

### Purpose
Communicate value: resource sharing and collaboration.

### Layout
Same structure as Welcome 1 with different content.

### Content
- **Title**: Share & Grow
- **Subtitle**: Share resources, join classes on WhatsApp/Telegram, and collaborate with your peers.

### CTAs
- **Primary**: "Next" → advances to Welcome 3
- **Secondary**: "Skip" → jumps to Signup

### Component
- `WelcomeSlide2.tsx` → uses `OnboardingSlideScreen.tsx`

---

## Screen 4: WelcomeSlide3 — "Track Progress"

### Purpose
Communicate value: gamification and portfolio building.

### Layout
Same structure as Welcome 1-2, but CTA says "Get Started".

### Content
- **Title**: Track Progress
- **Subtitle**: Build your portfolio, earn XP, and level up as you learn and create.

### CTAs
- **Primary**: "Get Started" → advances to Signup
- **No Skip** — this is the final welcome screen

### Component
- `WelcomeSlide3.tsx` → uses `OnboardingSlideScreen.tsx`

---

## Screen 5: SignupScreen

### Purpose
Collect essential user data to create account.

### Layout
```
┌────────────────────────────┐
│  ← (safe area)             │
│                            │
│  Create Account            │ ← Title (32px, bold)
│  Join your learning group  │ ← Subtitle (gray)
│                            │
│  Full Name                 │ ← Label
│  ┌────────────────────┐    │
│  │ Enter your name    │    │ ← Input (dark bg, rounded)
│  └────────────────────┘    │
│                            │
│  Email                     │
│  ┌────────────────────┐    │
│  │ you@example.com    │    │
│  └────────────────────┘    │
│                            │
│  Password                  │
│  ┌────────────────────┐    │
│  │ Min. 6 chars    👁️│    │ ← With show/hide toggle
│  └────────────────────┘    │
│                            │
│  Choose Your Track         │
│  ┌────────────────────┐    │
│  │ 📱 Social Media... │    │ ← Track option
│  └────────────────────┘    │
│  ┌────────────────────┐    │
│  │ ✍️ Content Writing │    │
│  └────────────────────┘    │
│  ┌────────────────────┐    │
│  │ 💻 Software Dev    │    │
│  └────────────────────┘    │
│                            │
│     ┌────────────┐         │
│     │  Continue  │         │ ← CTA (mint, full-width)
│     └────────────┘         │
│                            │
│  By continuing, you agree  │ ← Legal text (tiny, gray)
│  to our Terms...           │
│                            │
└────────────────────────────┘
```

### Fields
| Field | Type | Required | Validation |
|-------|------|----------|------------|
| Full Name | Text input | Yes | Non-empty |
| Email | Email input | Yes | Valid format |
| Password | Secure input | Yes | Min 6 chars |
| Track | Select (3 options) | Yes | Must select one |

### Validation
- Real-time error messages below each field
- Red border on invalid inputs
- Button disabled during loading

### Behavior
- Shows spinner during "API call" (1s simulated)
- Advances to Profile Setup on success

### Component
- `SignupScreen.tsx`

---

## Screen 6: ProfileSetupScreen

### Purpose
Optional profile completion — keep it quick.

### Layout
```
┌────────────────────────────┐
│  ← (safe area)             │
│                            │
│  Set Up Profile            │ ← Title
│  Optional — you can do     │ ← Subtitle (gray)
│  this later                │
│                            │
│         ┌────────┐         │
│         │   +    │         │ ← Avatar (96x96, pill shape)
│         └────────┘         │
│        Add Photo           │ ← Hint text (mint)
│                            │
│  Bio                       │
│  ┌────────────────────┐    │
│  │ Tell us about      │    │ ← Multiline input
│  │ yourself...        │    │
│  └────────────────────┘    │
│  Keep it short — a         │ ← Hint (gray, small)
│  sentence or two           │
│                            │
│  Focus Area                │
│  ┌──────┐ ┌──────────┐    │
│  │AI    │ │Automation│    │ ← Pill selectors
│  └──────┘ └──────────┘    │
│  ┌──────────┐ ┌────────┐  │
│  │Analytics │ │Creative│  │
│  └──────────┘ └────────┘  │
│  ┌──────────┐ ┌────────┐  │
│  │Strategy  │ │Develop.│  │
│  └──────────┘ └────────┘  │
│                            │
│     ┌────────────┐         │
│     │  Complete  │         │ ← CTA (mint)
│     │   Setup    │         │
│     └────────────┘         │
│                            │
│      Skip for now          │ ← Skip link
│                            │
└────────────────────────────┘
```

### Fields
| Field | Type | Required | Notes |
|-------|------|----------|-------|
| Avatar | Image picker | No | Tap to add |
| Bio | Text area | No | 1-2 sentences |
| Focus Area | Select (6 options) | No | Single select |

### Focus Areas
- AI Tools
- Automation
- Analytics
- Creative
- Strategy
- Development

### Behavior
- "Complete Setup" saves profile and enters main app
- "Skip for now" enters main app with defaults
- Loading spinner during save

### Component
- `ProfileSetupScreen.tsx`

---

## Edge Cases

### 1. First-time vs Returning User
- **First-time**: Full flow from Splash
- **Returning (not completed)**: Resumes from last step (persisted in AsyncStorage)
- **Returning (completed)**: Goes straight to main app

### 2. App Backgrounded Mid-Onboarding
- State persists in AsyncStorage
- User resumes where they left off
- Form data preserved

### 3. Form Validation Errors
- Inline error messages below each field
- Red border on invalid inputs
- Cannot proceed until errors fixed

### 4. Network Error During Signup
- In MVP: shows retry option (not implemented)
- Could add: "Something went wrong. Try again."

### 5. Skip Flow
- Welcome screens: Skip → Signup
- Profile setup: Skip → Main app
- User can complete profile later from Profile screen

### 6. Notification Permission
- Requested after onboarding completes
- User can enable or skip
- Stored in Expo Notifications

---

## Component Names for Developer

| Component | File | Purpose |
|-----------|------|---------|
| `SplashScreen` | `src/screens/onboarding/SplashScreen.tsx` | Brand intro |
| `OnboardingSlideScreen` | `src/screens/onboarding/OnboardingSlideScreen.tsx` | Reusable slide |
| `WelcomeSlide1` | `src/screens/onboarding/WelcomeSlide1.tsx` | Learn Together |
| `WelcomeSlide2` | `src/screens/onboarding/WelcomeSlide2.tsx` | Share & Grow |
| `WelcomeSlide3` | `src/screens/onboarding/WelcomeSlide3.tsx` | Track Progress |
| `SignupScreen` | `src/screens/onboarding/SignupScreen.tsx` | Account creation |
| `ProfileSetupScreen` | `src/screens/onboarding/ProfileSetupScreen.tsx` | Profile completion |
| `OnboardingNavigator` | `src/navigation/OnboardingNavigator.tsx` | Flow navigation |
| `NotificationHandler` | `src/components/NotificationHandler.tsx` | Permission prompt |
| `useOnboardingStore` | `src/store/useOnboardingStore.ts` | State management |
