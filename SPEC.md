# AI Knowledge Chat Interface - Specification

## Project Overview
- **Project Name**: Knowledge AI Chat
- **Type**: Web Application (Next.js)
- **Core Functionality**: AI-powered chat interface with knowledge base file upload, source inspection, and thought process visualization
- **Target Users**: Professionals seeking AI-assisted knowledge retrieval from local documents

## UI/UX Specification

### Layout Structure

**Main Layout (Three-column)**
1. **Left Sidebar - Knowledge Base** (280px fixed)
   - File upload area
   - List of uploaded files with status indicators
   - Collapsible on mobile

2. **Center Panel - Chat Window** (flexible, 50-70%)
   - Glassmorphism design
   - Message history with AI/user distinction
   - Input area with send button

3. **Right Panel - Source Inspector** (flexible, 30-50%)
   - Displays snippets from uploaded files
   - Syntax highlighting
   - Source file indicators

**Responsive Breakpoints**
- Desktop: > 1024px (full three-column)
- Tablet: 768px - 1024px (collapsible sidebar)
- Mobile: < 768px (single column with tabs)

### Visual Design

**Color Palette - Deepseek-inspired Dark Theme**
- Background Primary: `#0a0a0f` (near black with blue tint)
- Background Secondary: `#12121a` (card backgrounds)
- Background Tertiary: `#1a1a24` (elevated surfaces)
- Glass Effect: `rgba(18, 18, 26, 0.7)` with backdrop blur
- Border Color: `rgba(0, 255, 255, 0.1)` (subtle cyan)
- Accent Primary: `#00d4ff` (cyan)
- Accent Secondary: `#0099cc` (darker cyan)
- Accent Glow: `rgba(0, 212, 255, 0.3)` (glow effects)
- Text Primary: `#e4e4e7` (off-white)
- Text Secondary: `#a1a1aa` (muted)
- Text Muted: `#71717a` (very muted)
- Success: `#22c55e` (green)
- Warning: `#f59e0b` (amber)
- Error: `#ef4444` (red)

**Typography**
- Font Family: `"JetBrains Mono", "Fira Code", monospace` for code
- Font Family: `"IBM Plex Sans", system-ui, sans-serif` for UI
- Heading XL: 28px / 700
- Heading LG: 20px / 600
- Body: 14px / 400
- Small: 12px / 400
- Code: 13px / 400

**Spacing System**
- Base unit: 4px
- xs: 4px
- sm: 8px
- md: 16px
- lg: 24px
- xl: 32px
- 2xl: 48px

**Visual Effects**
- Glassmorphism: `backdrop-filter: blur(20px)` with semi-transparent backgrounds
- Glow effects on focus: `box-shadow: 0 0 20px rgba(0, 212, 255, 0.3)`
- Border glow: subtle cyan borders
- Transitions: 200ms ease for interactions, 300ms for panels

### Components

**1. Knowledge Base Sidebar**
- Header with title and upload button
- Drag-and-drop zone with dashed border
- File list items with:
  - File icon
  - File name (truncated)
  - File size
  - Delete button
- Empty state with upload prompt
- States: default, hover, uploading, error

**2. Chat Window**
- Header with title and thought process toggle
- Message bubbles:
  - User: right-aligned, cyan accent border
  - AI: left-aligned, glass effect background
- Typing indicator with animated dots
- Input area:
  - Textarea with placeholder
  - Send button with icon
  - Disabled state when uploading
- Auto-scroll to bottom on new messages

**3. Source Inspector**
- Header with title and clear button
- Snippet cards with:
  - Source file name badge
  - Content preview with highlighted matches
  - Copy button
- Empty state with guidance text

**4. Thought Process Panel**
- Toggle switch with label
- Animated thinking indicator:
  - Typewriter effect using Framer Motion
  - Dots animation
  - Cyan color scheme
- Expandable/collapsible

**5. File Upload**
- Drag-and-drop zone
- Click to browse
- File type restriction: .txt, .md, .json, .xml
- Progress indicator
- Success/error feedback

## Functionality Specification

### Core Features

**1. File Upload System**
- Accept text files: .txt, .md, .json, .xml
- Max file size: 5MB
- Store files in state (no backend persistence for demo)
- Display upload progress
- Show file list with metadata

**2. Chat Interface**
- Send messages (Enter to send, Shift+Enter for newline)
- Display message history
- Simulate AI response (for demo purposes)
- Show typing indicator during "thinking"
- Clear chat history option

**3. Source Inspector**
- Parse uploaded files
- Extract relevant snippets based on chat context
- Highlight matching text
- Display source attribution

**4. Thought Process Toggle**
- Switch to enable/disable thinking display
- Typewriter animation for "thinking" text
- Framer Motion for smooth animations

### User Interactions
- Click/tap to upload files
- Drag and drop files
- Type message and send
- Toggle thought process on/off
- Click on source snippet to copy
- Delete uploaded files

### Edge Cases
- Empty file upload attempt
- Invalid file type
- File too large
- Empty message submission
- No files uploaded when asking questions

## Acceptance Criteria

1. ✅ Three-panel layout renders correctly
2. ✅ Knowledge Base accepts file uploads
3. ✅ Chat messages can be sent and displayed
4. ✅ Source Inspector shows relevant snippets
5. ✅ Thought Process toggle works with typewriter animation
6. ✅ Glassmorphism effect visible on chat window
7. ✅ Dark theme with cyan accents applied throughout
8. ✅ Responsive layout works on different screen sizes
9. ✅ All animations smooth (60fps)
10. ✅ No console errors on page load

## Technical Stack
- Next.js 16 (App Router)
- React 19
- Tailwind CSS 4
- shadcn/ui components
- Framer Motion
- Lucide React icons
