# MooCode — UI Spec

## Visual Identity

### Brand Vibe
Fun, quirky, playful. Cow-themed but modern — not babyish. Think "Secret Society of Cows."

### Color Palette
- **Primary:** `#2D2D2D` (deep charcoal — cow black)
- **Secondary:** `#FFFFFF` (cow white)
- **Accent:** `#F5C518` (moo yellow — calls to action)
- **Background:** `#1A1A2E` (dark, mysterious — secret messages vibe)
- **Chat bubble (sent):** `#F5C518` with dark text
- **Chat bubble (received):** `#2D2D2D` with white text
- **Success:** `#4CAF50`
- **Error:** `#FF5252`

### Typography
- **Font:** System font (SF Pro on iOS, Roboto on Android) — no custom fonts for v1
- **App title / headers:** Bold, 24px
- **Body / messages:** Regular, 16px
- **Captions / hints:** Light, 13px, muted color

### Iconography
- 🐄 Cow emoji as logo placeholder (v1)
- Use Expo vector icons (MaterialIcons / Ionicons)

---

## Navigation Structure

```
Stack Navigator (root)
├── Auth Stack
│   ├── WelcomeScreen
│   ├── LoginScreen
│   └── RegisterScreen
└── Main Tab Navigator (after login)
    ├── Tab: Chat (chat-bubble icon)
    ├── Tab: Encode (lock icon)
    ├── Tab: Decode (unlock icon)
    └── Tab: Profile (person icon)
        └── ChatRoom (pushed from Chat tab)
```

---

## Screens

### 1. WelcomeScreen
- Full-screen dark background
- Big cow emoji centered (80px)
- Title: **"MooCode"** (bold, 36px, yellow)
- Subtitle: *"Secret messages. Cow style."* (16px, muted white)
- Button: **"Get Started"** → RegisterScreen (yellow, full-width, rounded)
- Link: "Already have an account? Log in" (small, bottom)

---

### 2. LoginScreen / RegisterScreen
- Dark background
- Back button top-left
- Logo small (top center)
- Form fields: Email + Password (+ Name on Register)
  - Input style: rounded border, `#444` background, white text, yellow focus border
- Primary button: **"Login"** / **"Create Account"** (yellow, full-width)
- Toggle link at bottom: "Don't have an account? Register" / "Already have one? Login"

---

### 3. ChatListScreen (Tab: Chat)
- Header: "MooCode 🐄" + compose icon (top right)
- List of conversations:
  - Avatar (initials circle, yellow bg)
  - Name (bold)
  - Last moo preview (italic, muted, truncated 30 chars): *"moo MOO Moo moo..."*
  - Timestamp (top right)
- Empty state: cow emoji + "No conversations yet. Start mooing! 🐄"
- FAB (+) button (yellow) → starts new chat

---

### 4. ChatRoomScreen
- Header: contact name + back arrow
- Messages area (scrollable):
  - Sent: yellow bubble, right-aligned, dark text
  - Received: dark bubble, left-aligned, white text
  - Each bubble shows MOO text
  - Long-press bubble → reveals decoded message (tooltip/modal)
  - Small 🔊 icon on each bubble → plays moo audio for that message
- Input area (bottom):
  - Text field: "Type your secret message..."
  - 🔊 button: preview audio before sending
  - Send button (yellow arrow)
- Encoding is automatic: user types plain text, it's encoded to moo on send

---

### 5. EncodeScreen (Tab: Encode)
- Header: "Encode 🔒"
- Large text area: "Type your message here..." (dark bg, white text, rounded)
- Output area below: moo sequence displayed (yellow text, monospace)
- Buttons row:
  - **"▶ Play Audio"** (play moo sequence as audio)
  - **"📋 Copy"** (copy moo text to clipboard)
  - **"Share"** (share sheet)
- Character count / word count at bottom

---

### 6. DecodeScreen (Tab: Decode)
- Header: "Decode 🔓"
- Text area: "Paste moo sequence here..." (accepts "moo MOO Moo" format)
- Decoded output below: plain text (white, large)
- Buttons:
  - **"🔍 Decode"** (yellow, triggers decode)
  - **"📋 Copy"** (copy decoded text)
- Error state: "Invalid moo sequence 🐄❓" if input doesn't parse

---

### 7. ProfileScreen (Tab: Profile)
- Avatar (initials, large, yellow circle)
- Name + email
- Settings list:
  - "Change Password"
  - "Notification Preferences"
  - "About MooCode"
  - "Log Out" (red text)

---

## Moo Alphabet Definition

Each letter = a sequence of 3 moo types:
- `moo` = short (like dot in Morse)
- `MOO` = long (like dash in Morse)
- `Moo` = rising (accent)

```
A = moo MOO
B = MOO moo moo moo
C = MOO moo MOO moo
D = MOO moo moo
E = moo
F = moo moo MOO moo
G = MOO MOO moo
H = moo moo moo moo
I = moo moo
J = moo MOO MOO MOO
K = MOO moo MOO
L = moo MOO moo moo
M = MOO MOO
N = MOO moo
O = MOO MOO MOO
P = moo MOO MOO moo
Q = MOO MOO moo MOO
R = moo MOO moo
S = moo moo moo
T = MOO
U = moo moo MOO
V = moo moo moo MOO
W = moo MOO MOO
X = MOO moo moo MOO
Y = MOO moo MOO MOO
Z = MOO MOO moo moo
0 = MOO MOO MOO MOO MOO
1 = moo MOO MOO MOO MOO
2 = moo moo MOO MOO MOO
3 = moo moo moo MOO MOO
4 = moo moo moo moo MOO
5 = moo moo moo moo moo
6 = MOO moo moo moo moo
7 = MOO MOO moo moo moo
8 = MOO MOO MOO moo moo
9 = MOO MOO MOO MOO moo
(space) = / 
```

---

## Component Library (for Dante)

```jsx
// MooButton — primary CTA
<TouchableOpacity style={{ backgroundColor: '#F5C518', borderRadius: 12, padding: 16 }}>
  <Text style={{ color: '#1A1A2E', fontWeight: 'bold', textAlign: 'center' }}>Button</Text>
</TouchableOpacity>

// MooInput — text input
<TextInput style={{ backgroundColor: '#2D2D2D', color: '#FFF', borderRadius: 10, padding: 14, borderWidth: 1, borderColor: '#444' }} />

// ChatBubble — sent
<View style={{ backgroundColor: '#F5C518', borderRadius: 18, borderBottomRightRadius: 4, padding: 12, maxWidth: '75%', alignSelf: 'flex-end' }} />

// ChatBubble — received  
<View style={{ backgroundColor: '#2D2D2D', borderRadius: 18, borderBottomLeftRadius: 4, padding: 12, maxWidth: '75%', alignSelf: 'flex-start' }} />
```

---

*UI Spec v1.0 — Nova for MooCode*
