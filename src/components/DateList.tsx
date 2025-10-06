import React, { useState } from 'react';

interface DateListProps {
  dates: string[];
  message: string;
}

export const DateList: React.FC<DateListProps> = ({ dates, message }) => {
  const [copied, setCopied] = useState(false);

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  const copyDates = async () => {
    const datesText = dates.join('\n');
    try {
      await navigator.clipboard.writeText(datesText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy dates:', err);
    }
  };

  const downloadJSON = () => {
    const data = {
      message,
      totalContributions: dates.length,
      dates,
      generatedAt: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `github-contributions-${message.toLowerCase().replace(/\s+/g, '-')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const downloadShellScript = () => {
    const script = `#!/bin/bash
# GitHub Contribution Script for "${message}"
# Generated on ${new Date().toLocaleDateString()}
# Total contributions needed: ${dates.length}

echo "Setting up GitHub contributions for message: ${message}"
echo "Total dates: ${dates.length}"

# Create a temporary directory for contributions
mkdir -p github-contributions
cd github-contributions

# Initialize git repo if not already done
if [ ! -d ".git" ]; then
    git init
    echo "# GitHub Contributions for ${message}" > README.md
    git add README.md
    git commit -m "Initial commit"
fi

# Create commits for each date
${dates.map(date => {
  const formattedDate = new Date(date).toLocaleDateString('en-US', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });
  return `# ${formattedDate}
echo "Creating contribution for ${date}"
echo "Contribution for ${date}" >> contributions.txt
git add contributions.txt
GIT_AUTHOR_DATE="${date}T12:00:00" GIT_COMMITTER_DATE="${date}T12:00:00" git commit -m "Contribution for ${date}"`;
}).join('\n\n')}

echo "All contributions created! You can now push to your GitHub repository."
echo "Make sure to set your remote origin: git remote add origin <your-repo-url>"
echo "Then push: git push -u origin main"`;

    const blob = new Blob([script], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `github-contributions-${message.toLowerCase().replace(/\s+/g, '-')}.sh`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-gray-800">
          Contribution Dates
        </h2>
        <span className="bg-github-green-200 text-white px-3 py-1 rounded-full text-sm font-medium">
          {dates.length} contributions
        </span>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        <button
          onClick={copyDates}
          className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${
            copied 
              ? 'bg-green-100 text-green-800 border border-green-300' 
              : 'bg-blue-100 text-blue-800 hover:bg-blue-200 border border-blue-300'
          }`}
        >
          {copied ? '✓ Copied!' : 'Copy Dates'}
        </button>
        
        <button
          onClick={downloadJSON}
          className="px-4 py-2 bg-gray-100 text-gray-800 hover:bg-gray-200 border border-gray-300 rounded-lg font-medium transition-colors duration-200"
        >
          Download JSON
        </button>
        
        <button
          onClick={downloadShellScript}
          className="px-4 py-2 bg-purple-100 text-purple-800 hover:bg-purple-200 border border-purple-300 rounded-lg font-medium transition-colors duration-200"
        >
          Download Shell Script
        </button>
      </div>

      <div className="max-h-96 overflow-y-auto border border-gray-200 rounded-lg">
        <div className="divide-y divide-gray-200">
          {dates.map((date, index) => (
            <div key={date} className="p-3 hover:bg-gray-50 transition-colors duration-150">
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-medium text-gray-800">
                    {formatDate(date)}
                  </span>
                  <span className="text-sm text-gray-500 ml-2">
                    ({date})
                  </span>
                </div>
                <span className="text-sm text-gray-400">
                  #{index + 1}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 p-3 bg-yellow-50 rounded-lg">
        <p className="text-sm text-yellow-800">
          <strong>Note:</strong> Make sure to make at least one commit on each of these dates 
          to see your message appear in your GitHub contribution graph. You can make any type 
          of commit (code, documentation, etc.) - GitHub counts all contributions!
        </p>
      </div>
    </div>
  );
};