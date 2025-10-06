# GitHub Message Planner

A web application that helps you plan GitHub contributions to spell out messages in your GitHub contribution graph.

## 🎯 Features

- **Message Input**: Enter any text message (up to 20 characters)
- **Date Planning**: Choose your starting Sunday for the contribution grid
- **Visual Preview**: See exactly how your message will look in the GitHub contribution graph
- **Export Options**: 
  - Copy dates to clipboard
  - Download JSON file with all contribution data
  - Download shell script for automated commit creation
- **GitHub-inspired Design**: Clean, modern UI with GitHub's color palette

## 🚀 Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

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

## 🛠️ How It Works

1. **Enter Your Message**: Type any text (letters and spaces only)
2. **Choose Start Date**: Select a Sunday as your starting point
3. **Generate Plan**: The app converts your message into a 7×53 grid using a 5×7 bitmap font
4. **View Results**: See the visual pattern and get a list of specific dates
5. **Export Data**: Copy dates, download JSON, or get a shell script for automation

## 📁 Project Structure

```
src/
├── components/
│   ├── InputForm.tsx      # Message input and date picker
│   ├── GridPreview.tsx    # Visual contribution pattern
│   └── DateList.tsx       # Date list with export options
├── utils/
│   ├── fontMap.ts         # 5×7 bitmap font definitions
│   └── messageToDates.ts  # Core logic for date calculation
├── App.tsx               # Main application component
├── main.tsx              # Application entry point
└── index.css             # Global styles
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

### Tech Stack

- **React 18** with TypeScript
- **Vite** for build tooling
- **Tailwind CSS** for styling
- **5×7 Bitmap Font** for character rendering

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## ⚠️ Disclaimer

This tool is for educational and fun purposes. Please use responsibly and in accordance with GitHub's terms of service.
