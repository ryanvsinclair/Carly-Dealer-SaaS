# Carly Dealer

A modern dealership management platform built with Next.js 14, designed for automotive sales professionals who need to manage inventory, customer relationships, deals, and operations from a single, calm interface.

## Features

### Domain-Driven Architecture

- **Dashboard** - Real-time metrics, recent activity, and upcoming appointments
- **Inventory Management** - Visual vehicle grid with quick actions and filtering
- **Lead Pipeline** - Kanban-style board with drag-and-drop stage progression
- **Deal Tracker** - Sortable table with expandable deal details
- **Appointment Calendar** - Week/day views with color-coded appointment types
- **Messaging** - Clean conversation interface with customer context panel
- **Reputation Management** - Review cards with sentiment indicators and response interface
- **Analytics & Reports** - Chart visualizations with time-range selectors and export options
- **Settings** - Tabbed configuration screens for Profile, Team, Integrations, and Preferences

### Design Features

- **Refined Minimalism** - Swiss rationalism with modern editorial design
- **Custom Typography** - Fraunces for headings, Manrope for UI, JetBrains Mono for data
- **Dual Theme Support** - Light mode (warm off-white) and Dark mode (deep navy)
- **Custom Color Palette** - Primary Blue (#0066FF), Secondary Purple (#7C3AED)
- **Smooth Transitions** - Purpose-driven motion with 200-300ms timing
- **Generous Spacing** - 8px base unit system for consistent rhythm
- **Subtle Depth** - Shadow-based elevation system across 3 levels

### Core Interactions

- **Global Navigation Shell** - Collapsible sidebar with domain icons
- **Universal Search** - Command-K triggered search across all domains
- **Quick Add Menu** - Global "+" button for creating vehicles, appointments, leads, deals
- **Theme Toggle** - Instant light/dark mode switching
- **Notification Center** - Dropdown panel for alerts and updates
- **Responsive Design** - Optimized for desktop and tablet devices

## Tech Stack

- **Framework**: Next.js 14 with App Router
- **Styling**: Tailwind CSS with custom design tokens
- **Components**: Radix UI + shadcn/ui component library
- **Icons**: Lucide React
- **Theme Management**: next-themes

## Getting Started

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

## Design Principles

1. **Every pixel should justify its existence** - Remove anything that doesn't serve a purpose
2. **Clarity over density** - Generous whitespace reduces visual fatigue
3. **Motion with purpose** - Transitions reveal hierarchy and provide feedback
4. **Restraint builds trust** - Professional appearance through minimal decoration

## Color System

### Light Mode
- Background: `#FAFAF9` (warm off-white)
- Foreground: `#1C1C1E` (soft charcoal)

### Dark Mode
- Background: `#0F1419` (deep navy)
- Foreground: `#E8E8EA` (soft white)

### Semantic Colors
- Primary: `#0066FF` (Blue)
- Secondary: `#7C3AED` (Purple)
- Success: `#10B981` (Green)
- Warning: `#F59E0B` (Amber)
- Error: `#EF4444` (Red)
