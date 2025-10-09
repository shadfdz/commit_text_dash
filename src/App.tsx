import { useState } from 'react';
import { InputForm } from './components/InputForm';
import { GridPreview } from './components/GridPreview';
import { DateList } from './components/DateList';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';
import { messageToDates, ContributionData } from './utils/messageToDates';
import { analytics } from './utils/analytics';
import { performanceMonitor } from './utils/performanceMonitor';

function App() {
  const [contributionData, setContributionData] = useState<ContributionData | null>(null);
  const [message, setMessage] = useState<string>('');
  const [showAnalytics, setShowAnalytics] = useState(false);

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
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="container mx-auto px-4 py-8">
        {!contributionData ? (
          <InputForm onGenerate={handleGenerate} />
        ) : (
          <div className="space-y-8">
            {/* Header with reset button */}
            <div className="text-center">
              <h1 className="text-4xl font-bold text-gray-800 mb-2">
                GitHub Message Planner
              </h1>
              <p className="text-gray-600 text-lg mb-4">
                Your contribution plan for: <span className="font-semibold text-github-green-300">"{message}"</span>
              </p>
              <div className="flex justify-center space-x-4">
                <button
                  onClick={handleReset}
                  className="px-6 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg font-medium transition-colors duration-200"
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
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-8 mt-16">
        <div className="container mx-auto px-4 text-center">
          <p className="text-gray-600 mb-2">
            Made with ❤️ for GitHub contributors
          </p>
          <p className="text-sm text-gray-500">
            Plan your contributions to spell out messages in your GitHub contribution graph
          </p>
          <div className="mt-4">
            <button
              onClick={() => {
                analytics.trackEvent('analytics_dashboard_opened');
                setShowAnalytics(true);
              }}
              className="text-sm text-blue-600 hover:text-blue-800 underline"
            >
              📊 View Analytics Dashboard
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
    </div>
  );
}

export default App;
