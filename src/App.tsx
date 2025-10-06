import { useState } from 'react';
import { InputForm } from './components/InputForm';
import { GridPreview } from './components/GridPreview';
import { DateList } from './components/DateList';
import { messageToDates, ContributionData } from './utils/messageToDates';

function App() {
  const [contributionData, setContributionData] = useState<ContributionData | null>(null);
  const [message, setMessage] = useState<string>('');

  const handleGenerate = (inputMessage: string, startDate: string) => {
    const data = messageToDates(inputMessage, startDate);
    setContributionData(data);
    setMessage(inputMessage);
  };

  const handleReset = () => {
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
              <button
                onClick={handleReset}
                className="px-6 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg font-medium transition-colors duration-200"
              >
                Plan Another Message
              </button>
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
        </div>
      </footer>
    </div>
  );
}

export default App;
