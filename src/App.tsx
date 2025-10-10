import { useState } from 'react';
import { InputForm } from './components/InputForm';
import { GridPreview } from './components/GridPreview';
import { DateList } from './components/DateList';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';
import { ThemeToggle } from './components/ThemeToggle';
import { EnhancedExportOptions } from './components/EnhancedExportOptions';
import { KeyboardShortcutsHelp } from './components/KeyboardShortcutsHelp';
import { messageToDates, ContributionData } from './utils/messageToDates';
import { analytics } from './utils/analytics';
import { performanceMonitor } from './utils/performanceMonitor';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { useTheme } from './hooks/useTheme';

function App() {
  const [contributionData, setContributionData] = useState<ContributionData | null>(null);
  const [message, setMessage] = useState<string>('');
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [showExportOptions, setShowExportOptions] = useState(false);
  const { isDark } = useTheme();

  const handleGenerate = (inputMessage: string, startDate: string) => {
    // Track form submission
    analytics.trackFormSubmit('message_generation', {
      messageLength: inputMessage.length,
      startDate,
      timestamp: Date.now()
    });

    // Mark performance measurement start
    performanceMonitor.mark('message-generation-start');

    const data = messageToDates(inputMessage, startDate);
    setContributionData(data);
    setMessage(inputMessage);

    // Track performance measurement end
    const duration = performanceMonitor.measure('message-generation', 'message-generation-start');
    performanceMonitor.trackInteraction('message-generation', 'complete', duration);

    // Track successful generation
    analytics.trackEvent('message_generated', {
      messageLength: inputMessage.length,
      datesGenerated: data.dates.length,
      duration
    });
  };

  const handleReset = () => {
    analytics.trackEvent('reset_application');
    setContributionData(null);
    setMessage('');
    setShowExportOptions(false);
  };

  // Keyboard shortcuts
  useKeyboardShortcuts([
    {
      key: 'Enter',
      ctrlKey: true,
      action: () => {
        if (!contributionData) {
          // Trigger form submission if on input form
          const form = document.querySelector('form');
          if (form) form.requestSubmit();
        }
      },
      description: 'Generate contribution plan'
    },
    {
      key: 'r',
      ctrlKey: true,
      action: handleReset,
      description: 'Reset application'
    },
    {
      key: 'a',
      ctrlKey: true,
      action: () => {
        analytics.trackEvent('analytics_dashboard_opened');
        setShowAnalytics(true);
      },
      description: 'Open analytics dashboard'
    },
    {
      key: 'e',
      ctrlKey: true,
      action: () => setShowExportOptions(!showExportOptions),
      description: 'Toggle export options'
    },
    {
      key: '?',
      ctrlKey: true,
      action: () => setShowShortcuts(true),
      description: 'Show keyboard shortcuts'
    },
    {
      key: 'Escape',
      action: () => {
        setShowAnalytics(false);
        setShowShortcuts(false);
        setShowExportOptions(false);
      },
      description: 'Close modals'
    }
  ]);

  return (
    <div className={`min-h-screen bg-gradient-to-br ${isDark ? 'from-gray-900 to-gray-800' : 'from-gray-50 to-gray-100'} transition-colors duration-300`}>
      {/* Header with theme toggle and shortcuts */}
      <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <h1 className="text-xl font-bold text-gray-800 dark:text-white">
              GitHub Message Planner
            </h1>
            <span className="text-sm text-gray-500 dark:text-gray-400 hidden sm:block">
              Plan your contributions to spell out messages
            </span>
          </div>
          <div className="flex items-center space-x-4">
            <ThemeToggle />
            <button
              onClick={() => setShowShortcuts(true)}
              className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white underline"
              title="Keyboard shortcuts (Ctrl+?)"
            >
              ⌨️ Shortcuts
            </button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {!contributionData ? (
          <InputForm onGenerate={handleGenerate} />
        ) : (
          <div className="space-y-8">
            {/* Header with reset button */}
            <div className="text-center">
              <h1 className="text-4xl font-bold text-gray-800 dark:text-white mb-2">
                Contribution Plan Generated
              </h1>
              <p className="text-gray-600 dark:text-gray-400 text-lg mb-4">
                Your contribution plan for: <span className="font-semibold text-github-green-300">"{message}"</span>
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <button
                  onClick={handleReset}
                  className="px-6 py-2 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg font-medium transition-colors duration-200"
                >
                  Plan Another Message
                </button>
                <button
                  onClick={() => {
                    analytics.trackEvent('analytics_dashboard_opened');
                    setShowAnalytics(true);
                  }}
                  className="px-6 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition-colors duration-200"
                >
                  📊 Analytics
                </button>
                <button
                  onClick={() => setShowExportOptions(!showExportOptions)}
                  className="px-6 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg font-medium transition-colors duration-200"
                >
                  📤 Export Options
                </button>
              </div>
            </div>

            {/* Grid Preview */}
            <GridPreview 
              grid={contributionData.grid} 
              startDate={contributionData.startDate} 
            />

            {/* Date List */}
            <DateList 
              dates={contributionData.dates} 
              message={message}
            />

            {/* Enhanced Export Options */}
            {showExportOptions && (
              <EnhancedExportOptions 
                contributionData={contributionData} 
                message={message}
              />
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 py-8 mt-16">
        <div className="container mx-auto px-4 text-center">
          <p className="text-gray-600 dark:text-gray-400 mb-2">
            Made with ❤️ for GitHub contributors
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-500">
            Plan your contributions to spell out messages in your GitHub contribution graph
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-4">
            <button
              onClick={() => {
                analytics.trackEvent('analytics_dashboard_opened');
                setShowAnalytics(true);
              }}
              className="text-sm text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 underline"
            >
              📊 View Analytics Dashboard
            </button>
            <button
              onClick={() => setShowShortcuts(true)}
              className="text-sm text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-300 underline"
            >
              ⌨️ Keyboard Shortcuts
            </button>
          </div>
        </div>
      </footer>

      {/* Analytics Dashboard */}
      <AnalyticsDashboard 
        isVisible={showAnalytics} 
        onClose={() => {
          analytics.trackEvent('analytics_dashboard_closed');
          setShowAnalytics(false);
        }} 
      />

      {/* Keyboard Shortcuts Help */}
      <KeyboardShortcutsHelp 
        isVisible={showShortcuts} 
        onClose={() => setShowShortcuts(false)} 
      />
    </div>
  );
}

export default App;
