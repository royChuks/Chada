# Chada Onboarding Flow — Developer Guide

## Overview

The onboarding flow is the first experience users have with Chada. It must be fast, clear, and get users to the main app in under 60 seconds.

## Flow Structure

```
Splash (2s) → Welcome 1 → Welcome 2 → Welcome 3 → Signup → Profile Setup → Main App
```

**Total screens: 6** (1 splash + 3 welcome + 1 signup + 1 profile setup)

## Screen Breakdown

### 1. SplashScreen
- **Duration**: 2 seconds (auto-advance)
- **Content**: Logo, app name "Chada", tagline "Learn. Build. Grow."
- **Animation**: Fade in + scale spring
- **Background**: Dark gradient (#0A2A2A → #0D3B3B)

### 2. WelcomeSlide1 — "Learn Together"
- **Icon**: 🤝
- **Title**: Learn Together
- **Subtitle**: Join a community of learners mastering social media marketing, content writing, and software development.
- **CTA**: "Next"
- **Skip**: Available

### 3. WelcomeSlide2 — "Share & Grow"
- **Icon**: 🚀
- **Title**: Share & Grow
- **Subtitle**: Share resources, join classes on WhatsApp/Telegram, and collaborate with your peers.
- **CTA**: "Next"
- **Skip**: Available

### 4. WelcomeSlide3 — "Track Progress"
- **Icon**: 📈
- **Title**: Track Progress
- **Subtitle**: Build your portfolio, earn XP, and level up as you learn and create.
- **CTA**: "Get Started" (leads to signup)
- **Skip**: Not available (this is the final welcome screen)

### 5. SignupScreen
- **Fields**:
  - Full Name (required)
  - Email (required, validated)
  - Password (required, min 6 chars)
  - Track Selection (required, single select)
- **Tracks**:
  - 📱 Social Media Marketing
  - ✍️ Content Writing
  - 💻 Software Development
- **CTA**: "Continue"
- **Validation**: Real-time error messages
- **Loading state**: Shows spinner during "API call"

### 6. ProfileSetupScreen
- **Fields** (all optional):
  - Avatar (tap to add)
  - Bio (text area, 1-2 sentences)
  - Focus Area (single select from pills)
- **Focus Areas**: AI Tools, Automation, Analytics, Creative, Strategy, Development
- **CTA**: "Complete Setup"
- **Skip**: "Skip for now" link

## File Structure

```
src/
├── screens/
│   └── onboarding/
│       ├── SplashScreen.tsx
│       ├── OnboardingSlideScreen.tsx  (reusable component)
│       ├── WelcomeSlide1.tsx
│       ├── WelcomeSlide2.tsx
│       ├── WelcomeSlide3.tsx
│       ├── SignupScreen.tsx
│       └── ProfileSetupScreen.tsx
├── navigation/
│   ├── OnboardingNavigator.tsx
│   ├── RootNavigator.tsx (updated)
│   └── index.ts (updated)
├── store/
│   ├── useOnboardingStore.ts
│   └── useAppStore.ts (existing)
├── types/
│   ├── index.ts (existing)
│   └── onboarding.ts
├── components/
│   └── NotificationHandler.tsx
└── utils/
    └── animations.ts
```

## State Management

### useOnboardingStore (Zustand)
- `currentStep`: Current screen in the flow
- `formData`: Signup form data
- `profileData`: Profile setup data
- `validationErrors`: Form validation errors
- Actions: `nextStep()`, `prevStep()`, `validateStep()`, `completeOnboarding()`

### useAppStore (existing)
- `hasCompletedOnboarding`: Boolean flag
- `currentUserId`: Set after signup
- `setOnboardingComplete()`: Marks onboarding as done

## Navigation Flow

1. **App.tsx** checks `hasCompletedOnboarding` and `currentUserId`
2. If not complete, renders `OnboardingNavigator`
3. `OnboardingNavigator` uses `currentStep` from store to determine screen
4. After profile setup, `setOnboardingComplete()` is called
5. `RootNavigator` then shows main app tabs

## Design System Usage

### Colors
- Background: `darkTheme.background` (#0A2A2A)
- Primary text: `colors.white`
- Secondary text: `colors.gray400`
- Accent: `colors.secondary` (#5EBD8E)
- Error: `colors.error`

### Spacing
- Page horizontal: `spacing.pageHorizontal` (20px)
- Section gap: `spacing.sectionGap` (24px)
- Card padding: `spacing.cardPadding` (16px)

### Border Radius
- Cards: `borderRadius.lg` (16px)
- Buttons: `borderRadius.lg` (16px)
- Pills: `borderRadius.pill` (999px)
- Inputs: `borderRadius.md` (12px)

### Typography
- Headings: `textStyles.h1`, `textStyles.h2`
- Body: `textStyles.body`
- Labels: `textStyles.label`
- Buttons: `textStyles.button`

## Edge Cases

### First-time vs Returning User
- Store persists `currentStep` and form data
- If user closes app mid-onboarding, they resume where they left off
- `hasCompletedOnboarding` flag prevents re-showing onboarding

### Error States
- Form validation shows inline errors
- Network errors during "signup" would show retry option (not implemented in MVP)
- Empty states handled with helpful messaging

### Skip Flow
- Users can skip welcome screens (goes to signup)
- Users can skip profile setup (completes onboarding with defaults)

## Performance Notes

- No heavy illustrations — uses emoji icons
- Minimal animations (fade + scale only)
- No video or voice
- Lightweight state management (Zustand)
- AsyncStorage for persistence

## Testing Checklist

- [ ] Splash auto-advances after 2s
- [ ] Welcome screens show correct content
- [ ] Skip buttons work correctly
- [ ] Form validation shows errors
- [ ] Track selection works
- [ ] Profile setup saves data
- [ ] Onboarding completes and shows main app
- [ ] Returning users don't see onboarding
- [ ] State persists on app close/reopen
