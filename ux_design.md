# BuddyBot UX Specification

<screens>

## 1. Onboarding Screen (3 steps)
**Purpose:** Welcome new users, collect kid profile info.

**Step 1 - Welcome:**
- Large animated robot mascot (BuddyBot) waving, bouncing entrance animation
- Text: "Hi there! I'm BuddyBot!" in large playful font (24px+)
- Subtitle: "I'm your learning buddy! Let's be friends!"
- Big rounded "Next" button at bottom

**Step 2 - Kid Info:**
- "What's your name?" with large text input (floating label, 20px font, rounded 16px)
- "How old are you?" with large tappable age bubbles (3-12) in a grid, each 64x64px circle with number
- BuddyBot mascot peeking from side with speech bubble "Tell me about you!"
- "Next" button

**Step 3 - Avatar Selection:**
- "Pick your look!" heading
- Grid of 6 colorful avatar options (cartoon animals: bear, cat, bunny, dog, owl, fox) as 80x80 tappable circles with selection ring
- BuddyBot says "Great choice!"
- "Let's Go!" button → navigates to Home

**Layout:** Full-screen, centered content, no back button on step 1. Progress dots at top.

## 2. Home Screen
**Purpose:** Main hub for kid interaction.

**Key UI Elements:**
- Top bar: Kid's avatar + name ("Hi, [Name]!") left-aligned, settings gear icon (parent access) right-aligned
- Center: Large animated BuddyBot mascot (idle bounce animation, ~200px tall)
- Speech bubble from BuddyBot with rotating fun facts/greetings: "Did you know octopuses have 3 hearts?"
- Two large action buttons stacked vertically below mascot:
  - 🎤 "Talk to Buddy" - gradient button (primary), 60px height, rounded 24px, icon left
  - 📖 "Story Time" - gradient button (accent), 60px height, rounded 24px, icon left
- Bottom: Remaining time indicator (friendly format: "⏰ 25 minutes of fun left today!")
- When time is up: buttons disabled, BuddyBot says "Time to take a break! See you tomorrow!" with sleeping animation

**Layout:** No bottom tabs. Single scrollable column, centered.

## 3. Talk Screen
**Purpose:** Voice conversation with AI.

**Key UI Elements:**
- Top bar: Back arrow (left), "Talking to Buddy" title (center)
- Conversation area (scrollable): Chat bubbles - kid messages (right, colored bubble) and BuddyBot messages (left, with small mascot avatar). Max 50 messages shown.
- Center mascot area: BuddyBot character ~120px, animated states:
  - Idle: gentle bounce
  - Listening: ears perked up, eyes wide, pulsing glow ring around it
  - Thinking: eyes spinning/looking up, dots animation
  - Speaking: mouth moving, happy expression, subtle bounce
- Bottom: Large circular mic button (80px diameter), gradient fill
  - Default state: mic icon, label "Hold to Talk"
  - Pressed state: pulsing red ring, waveform visualization, label "Listening..."
  - Release: sends audio for processing
- Time remaining small indicator at top right

**User Actions:**
- Press and hold mic → speech-to-text captures input
- Release → sends text to backend AI → receives response → TTS plays response
- Scroll through conversation history
- Back button returns to Home

## 4. Story Screen
**Purpose:** AI-generated interactive stories.

**Key UI Elements:**
- Top bar: Back arrow, "Story Time" title
- Topic selection grid (2 columns, large cards 150px tall, rounded 20px):
  - 🦁 Animals (safari illustration)
  - 🚀 Space (stars/rocket illustration)
  - ⚔️ Adventure (treasure map illustration)
  - 🧚 Fairy Tales (castle illustration)
- Each card: colorful gradient background, large emoji/icon, bold label text

**After topic selection → Story View:**
- BuddyBot mascot at top with storyteller hat, animated speaking
- Story text area: large readable text (18px), appearing paragraph by paragraph with fade-in
- TTS auto-plays the story narration
- Controls at bottom: Pause/Play button (large, 60px), "New Story" button
- When story ends: BuddyBot claps, "The End!" animation, "Another Story?" and "Go Home" buttons

## 5. Parent PIN Entry
**Purpose:** Gate access to parent dashboard.

**Key UI Elements:**
- Modal overlay or full screen with "Parent Area" heading
- 4-digit PIN input with large number pad (calculator style, 70px buttons)
- PIN dots display (4 circles, filled as digits entered)
- "Cancel" link below
- Error shake animation on wrong PIN
- Default PIN: 1234

## 6. Parent Dashboard
**Purpose:** Parental controls and usage monitoring.

**Key UI Elements:**
- Top bar: "Parent Dashboard" title, "X" close button (returns to Home)
- **Today's Usage** card: circular progress ring showing minutes used / limit, e.g. "18 / 30 min"
- **Daily Time Limit** section: Row of selectable pill buttons: 15 / 30 / 45 / 60 min. Active one highlighted with primary color.
- **Recent Topics** section: Scrollable list of recent conversation topics with timestamps (e.g. "Asked about dinosaurs - 2:30 PM", "Story: Space Adventure - 1:15 PM"). Max 20 items.
- **Kid Profile** section: Shows name, age, avatar. "Edit" button opens inline edit.
- **Change PIN** button at bottom
- **Logout** button (red text) at very bottom

**Layout:** Scrollable single column, card-based sections with 16px spacing.

</screens>

<navigation>

**Unauthenticated Flow (Stack):**
1. Login Screen (email/password + sign up link)
2. Sign Up Screen (email, password, name)
3. → On auth success → check if kid profile exists
   - No profile → Onboarding
   - Has profile → Home

**Authenticated Flow (Stack, no tabs):**
- Home Screen (root)
  - → Talk Screen (push)
  - → Story Screen (push) → Story View (replace content, same screen)
  - → Parent PIN Entry (modal) → Parent Dashboard (push)

**Auth Guard:** All screens except Login/Signup require authentication token.
**Session Check:** On app launch, GET /api/auth/me. If valid → Home (or Onboarding if no kid profile). If invalid → Login.

**Transitions:**
- Stack push: slide from right
- Modal (PIN entry): slide from bottom
- Back: slide left

</navigation>

<design_direction>

**Theme:** LIGHT theme - this is a kids app, bright and cheerful
- Background: warm gradient from #FFF8E7 (cream) to #FFF0F5 (lavender blush)
- Card backgrounds: white with subtle shadows and colored borders

**Color Palette:**
- Primary: #6C63FF (friendly purple) 
- Accent: #FF6B6B (coral red)
- Secondary accents: #4ECDC4 (teal), #FFE66D (sunny yellow), #FF8A5C (orange)
- Text: #2D3436 (dark gray, not black)
- Subtle text: #636E72

**Color Application:**
- Gradient buttons: [#6C63FF, #A78BFA] for primary, [#FF6B6B, #FF8A5C] for accent
- Topic cards: each has unique gradient (Animals: #4ECDC4→#2ECC71, Space: #6C63FF→#A78BFA, Adventure: #FF8A5C→#FFE66D, Fairy Tales: #FF6B6B→#FF85A1)
- Chat bubbles: kid = #6C63FF with white text, BuddyBot = #F0F0F0 with dark text

**Typography:**
- Display/Headings: "Nunito" (rounded, playful, kid-friendly) Bold/ExtraBold
- Body: "Nunito" Regular/SemiBold
- Type scale: Display 32px → Heading 24px → Body 18px → Caption 14px (larger than standard for kids)

**Backgrounds:** Layered - base gradient + subtle floating shapes (circles, stars) at low opacity for playfulness

</design_direction>

<animation_and_motion>

- **BuddyBot Mascot:** Continuous idle animation (gentle float/bounce using Animated.loop). State transitions (idle→listening→thinking→speaking) with spring animations.
- **Mic Button:** Press: scale to 0.9 + haptic. While held: pulsing ring animation (scale 1→1.3 repeating) with color pulse. Release: scale back to 1.
- **Chat Bubbles:** Slide in from bottom with fade, staggered 100ms delay between consecutive messages.
- **Story Text:** Paragraph fade-in as TTS reads each section.
- **Topic Cards:** Press scale 0.95 with spring. Staggered entrance on screen load.
- **Screen Transitions:** Slide with fade, 300ms duration.
- **Time's Up:** BuddyBot transition to sleeping pose with gentle fade, buttons gray out.
- **PIN Entry:** Wrong PIN → shake animation on dots. Correct → checkmark scale-in.
- **Loading States:** Skeleton shimmer for dashboard data. BuddyBot thinking animation while waiting for AI response.
- **Respect reduced motion:** Fall back to simple opacity transitions.

</animation_and_motion>

<component_standards>

- **Buttons:** Minimum 60px height, rounded 24px, gradient fill, large text (18px bold). Press: scale 0.97 + haptic. Disabled: 50% opacity.
- **Inputs:** Rounded 16px, 56px height, 18px font. Floating labels. Focus: border color change to primary. Error: red border + shake.
- **Cards:** Rounded 20px, white background, shadow (elevation 3), 16px padding. Press animation for interactive cards.
- **Avatar Circles:** 64-80px, rounded full, 4px border on selection (primary color).
- **Lists:** FlatList for conversation bubbles and recent topics. Staggered fade-in.
- **States:** Skeleton shimmer for loading. Empty state: BuddyBot with message. Error: retry button with BuddyBot sad face.
- **Spacing:** 8pt grid. Content padding 16-24px.
- **Accessibility:** Touch targets 48pt+ (kids need larger). High contrast text. Accessible labels on all interactive elements.

</component_standards>