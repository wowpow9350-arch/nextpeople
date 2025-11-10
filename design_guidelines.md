# Dating App Design Guidelines

## Design Approach

**Reference-Based Approach**: Drawing inspiration from successful dating platforms like Bumble, Hinge, and Korean dating apps (Amanda, GLAM) that balance emotional appeal with functional clarity. The design must create trust while maintaining warmth and approachability.

## Core Design Principles

1. **Trust Through Clarity**: Clean, unambiguous form design that communicates security
2. **Emotional Warmth**: Inviting aesthetics that reduce anxiety around dating
3. **Progressive Disclosure**: One focused task per screen to prevent overwhelm
4. **Celebration of Milestones**: Each completed step feels like progress

## Typography System

**Font Stack**: Google Fonts - "Noto Sans KR" (primary, 400/500/600) paired with "Inter" (supporting)

**Hierarchy**:
- Headers: 2xl to 3xl, font-weight 600
- Subheaders: lg to xl, font-weight 500  
- Body text: base, font-weight 400
- Input labels: sm, font-weight 500
- Helper text: xs to sm, font-weight 400

## Layout System

**Spacing Scale**: Tailwind units of 3, 4, 6, 8, 12, 16 for consistent rhythm

**Container Strategy**:
- Mobile-first single column: max-w-md centered
- Form sections: p-6 to p-8 on cards
- Between elements: space-y-6 for form groups, space-y-3 for related items
- Screen padding: px-4 on mobile, px-6 on tablet+

## Component Library

### Authentication Screens

**Login Screen**:
- Centered card layout with max-w-md
- Logo/app name at top (mb-8)
- Input fields with floating labels
- "Remember me" checkbox aligned left
- Primary CTA button full-width (h-12)
- Secondary links below in two columns: "회원가입" (left) | "아이디/비밀번호 찾기" (right)
- Links use text-sm with appropriate spacing

**Registration Flow** (Multi-step):

**Step 1 - Basic Info**:
- Progress indicator at top (5 steps)
- Name input field (full-width)
- Gender selection: Two large toggle buttons (남/여) in grid-cols-2, gap-3, h-14 each

**Step 2 - Birth Date**:
- Three select dropdowns in grid (Year/Month/Day)
- Year: grid-cols-3, Month: grid-cols-3, Day: grid-cols-4 on larger screens
- Helper text below about age verification

**Step 3 - Account Creation**:
- ID input with availability check indicator
- Password input with strength meter below
- Password confirmation input
- Requirements list (sm text, space-y-1)

**Step 4 - Phone Verification**:
- Phone number input with country code selector
- "인증번호 받기" button aligned to input
- Verification code input (appears after sending)
- Timer display (3:00) next to verification field
- "재전송" link for resend

**Step 5 - Completion**:
- Success icon/illustration
- Welcome message (text-xl, font-semibold)
- Brief next steps description
- "시작하기" primary button

### Form Elements

**Input Fields**:
- Height: h-12
- Rounded: rounded-lg
- Border width: border-2
- Padding: px-4
- Focus state: Distinct border treatment
- Error state: Border treatment + helper text below

**Buttons**:
- Primary: h-12, rounded-lg, font-medium, full-width for main actions
- Secondary: Similar sizing but outlined treatment
- Text buttons: No background, p-2 for comfortable tap targets

**Gender Selector**:
- Card-style buttons with icon + text
- Selected state: distinct border/fill treatment
- Min height: h-14
- Icons from Heroicons (user icons)

**Phone Verification**:
- Input group: flex layout with button aligned
- Verification code: Letter-spaced input (tracking-wider) for 6-digit code
- Timer: Positioned top-right of verification input

### Navigation

**Progress Indicator**:
- 5 dots/steps aligned horizontally
- Current step highlighted
- Completed steps indicated
- mb-8 from content

**Back Button**:
- Top-left corner of each step
- Icon only (Heroicons chevron-left)
- Size: h-10 w-10

## Icons

**Library**: Heroicons (CDN)

**Usage**:
- User/profile icons for gender selection
- Lock icon for password fields
- Phone icon for phone verification
- Check icon for successful verification
- X icon for errors/close actions

## Images

**No hero images** - This is a form-focused utility flow. Keep visual focus on the interaction, not decorative imagery.

**Optional brand touchpoint**: Small illustration/icon on completion screen only (max-h-24)

## Accessibility

- All inputs have associated labels
- Proper form field types (tel for phone, password for password)
- ARIA labels for icon-only buttons
- Clear error messaging with sufficient contrast
- Focus indicators on all interactive elements
- Minimum tap target size of 44x44px

## Screen-Specific Notes

**아이디/비밀번호 찾기**:
- Tab navigation: "아이디 찾기" | "비밀번호 찾기"
- Phone verification as primary recovery method
- Same verification flow as registration
- Results displayed in card format