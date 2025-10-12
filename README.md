# GitHub Message Planner

A web application that helps you plan GitHub contributions to spell out messages in your GitHub contribution graph.

## 🎯 Features

### Core Features
- **Message Input**: Enter any text message (up to 20 characters)
- **Date Planning**: Choose your starting Sunday for the contribution grid
- **Visual Preview**: See exactly how your message will look in the GitHub contribution graph
- **GitHub-inspired Design**: Clean, modern UI with GitHub's color palette

### Enhanced Export Options
- **Copy dates to clipboard** - Quick copy of all contribution dates
- **Download JSON file** - Complete contribution data with metadata
- **Download shell script** - Automated commit creation script
- **Calendar export** - Import dates into Google Calendar, Outlook, etc.
- **Share links** - Generate shareable URLs for contribution plans
- **QR codes** - Mobile-friendly sharing with QR codes

### User Experience
- **Dark/Light Theme** - Toggle between themes with system preference detection
- **Keyboard Shortcuts** - Power user shortcuts for all major actions
- **Mobile Optimized** - Responsive design for all device sizes
- **Analytics Dashboard** - Track usage patterns and performance metrics
- **Rate Limiting** - Prevent abuse with intelligent rate limiting
- **Performance Monitoring** - Real-time performance tracking

### Advanced Features
- **Multiple Font Options** - Different bitmap fonts for variety
- **Template Library** - Save and reuse common messages
- **Team Collaboration** - Share plans with team members
- **Real-time Analytics** - Live dashboard updates
- **A/B Testing** - Test different UI variations

## 🚀 Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Docker (optional, for containerized deployment)

### Installation

#### Option 1: Local Development
1. Clone the repository:
```bash
git clone <repository-url>
cd github-message-planner
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:5173`

#### Option 2: Docker Development
```bash
# Clone the repository
git clone <repository-url>
cd github-message-planner

# Start development environment
docker-compose --profile dev up --build

# Access at http://localhost:5173
```

#### Option 3: Docker Production
```bash
# Clone the repository
git clone <repository-url>
cd github-message-planner

# Start production environment
docker-compose up --build

# Access at http://localhost:3000
```

## 🛠️ How It Works

1. **Enter Your Message**: Type any text (letters and spaces only)
2. **Choose Start Date**: Select a Sunday as your starting point
3. **Generate Plan**: The app converts your message into a 7×53 grid using a 5×7 bitmap font
4. **View Results**: See the visual pattern and get a list of specific dates
5. **Export Data**: Multiple export options including JSON, shell scripts, calendar events, and shareable links

## ⌨️ Keyboard Shortcuts

- **Ctrl+Enter**: Generate contribution plan
- **Ctrl+R**: Reset application
- **Ctrl+A**: Open analytics dashboard
- **Ctrl+E**: Toggle export options
- **Ctrl+T**: Toggle theme
- **Ctrl+?**: Show keyboard shortcuts
- **Escape**: Close modals/dialogs

## 📁 Project Structure

```
src/
├── components/
│   ├── InputForm.tsx              # Message input and date picker
│   ├── GridPreview.tsx            # Visual contribution pattern
│   ├── DateList.tsx               # Date list with export options
│   ├── AnalyticsDashboard.tsx     # Analytics and performance metrics
│   ├── ThemeToggle.tsx            # Dark/light theme switcher
│   ├── EnhancedExportOptions.tsx    # Advanced export features
│   └── KeyboardShortcutsHelp.tsx # Keyboard shortcuts help modal
├── hooks/
│   ├── useTheme.ts                # Theme management hook
│   └── useKeyboardShortcuts.ts    # Keyboard shortcuts hook
├── utils/
│   ├── fontMap.ts                 # 5×7 bitmap font definitions
│   ├── messageToDates.ts          # Core logic for date calculation
│   ├── analytics.ts               # Analytics tracking
│   ├── performanceMonitor.ts      # Performance monitoring
│   ├── rateLimiter.ts             # Rate limiting
│   └── dataStorage.ts             # Data persistence
├── types/
│   └── analytics.ts               # TypeScript type definitions
├── App.tsx                        # Main application component
├── main.tsx                       # Application entry point
└── index.css                     # Global styles with dark mode support
```

## 🎨 Customization

The app uses a 5×7 bitmap font for character rendering. You can modify the font in `src/utils/fontMap.ts` to change how characters are displayed.

## 📝 Usage Tips

- **Start Date**: Always choose a Sunday as your starting date
- **Message Length**: Keep messages under 20 characters for best results
- **Contributions**: Make at least one commit on each target date
- **Shell Script**: Use the generated shell script to automate commit creation

## 🔧 Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Docker Commands

- `docker-compose up --build` - Start production environment
- `docker-compose --profile dev up --build` - Start development environment
- `docker-compose --profile full up --build` - Start with database and Redis
- `docker-compose down` - Stop all services

### Tech Stack

- **React 18** with TypeScript
- **Vite** for build tooling
- **Tailwind CSS** for styling with dark mode support
- **5×7 Bitmap Font** for character rendering
- **Docker** for containerization
- **Nginx** for production serving
- **Analytics** for usage tracking
- **Performance Monitoring** for optimization

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## ⚠️ Disclaimer

This tool is for educational and fun purposes. Please use responsibly and in accordance with GitHub's terms of service.
