import React, { useState } from 'react';
import { ContributionData } from '../utils/messageToDates';
import { analytics } from '../utils/analytics';

interface EnhancedExportOptionsProps {
  contributionData: ContributionData;
  message: string;
}

export const EnhancedExportOptions: React.FC<EnhancedExportOptionsProps> = ({
  contributionData,
  message
}) => {
  const [isExporting, setIsExporting] = useState<string | null>(null);

  const generateShellScript = () => {
    const dates = contributionData.dates.map(date => 
      `git commit --allow-empty -m "${message}" --date="${date}"`
    ).join('\n');
    
    return `#!/bin/bash
# GitHub Contribution Message: "${message}"
# Generated on ${new Date().toLocaleDateString()}
# 
# Instructions:
# 1. Create a new repository or use an existing one
# 2. Run this script to create commits for each date
# 3. Push to GitHub to see your message in the contribution graph

${dates}
`;
  };

  const generateCalendarEvent = (date: string) => {
    const eventDate = new Date(date);
    const endDate = new Date(eventDate);
    endDate.setHours(23, 59, 59);
    
    return {
      title: `GitHub Contribution: ${message}`,
      start: eventDate.toISOString(),
      end: endDate.toISOString(),
      description: `Make a GitHub contribution to spell out "${message}"`,
      location: 'GitHub'
    };
  };

  const exportToJSON = async () => {
    setIsExporting('json');
    try {
      const data = {
        message,
        startDate: contributionData.startDate,
        dates: contributionData.dates,
        grid: contributionData.grid,
        metadata: {
          generatedAt: new Date().toISOString(),
          totalContributions: contributionData.dates.length,
          messageLength: message.length
        }
      };

      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `github-contribution-${message.toLowerCase().replace(/\s+/g, '-')}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      analytics.trackEvent('export_json', { messageLength: message.length });
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setIsExporting(null);
    }
  };

  const exportToShell = async () => {
    setIsExporting('shell');
    try {
      const script = generateShellScript();
      const blob = new Blob([script], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `github-contribution-${message.toLowerCase().replace(/\s+/g, '-')}.sh`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      analytics.trackEvent('export_shell', { messageLength: message.length });
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setIsExporting(null);
    }
  };

  const copyToClipboard = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text);
      analytics.trackEvent('copy_to_clipboard', { type, messageLength: message.length });
      
      // Show success feedback
      const button = document.querySelector(`[data-copy-type="${type}"]`) as HTMLButtonElement;
      const originalText = button.textContent;
      button.textContent = 'Copied!';
      button.classList.add('bg-green-500');
      setTimeout(() => {
        button.textContent = originalText;
        button.classList.remove('bg-green-500');
      }, 2000);
    } catch (error) {
      console.error('Copy failed:', error);
    }
  };

  const exportToCalendar = async () => {
    setIsExporting('calendar');
    try {
      const events = contributionData.dates.map(date => generateCalendarEvent(date));
      
      // Create ICS file content
      const icsContent = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//GitHub Message Planner//EN',
        'CALSCALE:GREGORIAN',
        'METHOD:PUBLISH',
        ...events.flatMap(event => [
          'BEGIN:VEVENT',
          `UID:${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          `DTSTART:${event.start.replace(/[-:]/g, '').split('.')[0]}Z`,
          `DTEND:${event.end.replace(/[-:]/g, '').split('.')[0]}Z`,
          `SUMMARY:${event.title}`,
          `DESCRIPTION:${event.description}`,
          `LOCATION:${event.location}`,
          'END:VEVENT'
        ]),
        'END:VCALENDAR'
      ].join('\n');

      const blob = new Blob([icsContent], { type: 'text/calendar' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `github-contribution-${message.toLowerCase().replace(/\s+/g, '-')}.ics`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      analytics.trackEvent('export_calendar', { messageLength: message.length });
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setIsExporting(null);
    }
  };

  const generateShareLink = () => {
    const data = {
      message,
      startDate: contributionData.startDate,
      dates: contributionData.dates
    };
    
    const encoded = btoa(JSON.stringify(data));
    const shareUrl = `${window.location.origin}?share=${encoded}`;
    
    copyToClipboard(shareUrl, 'share');
    analytics.trackEvent('generate_share_link', { messageLength: message.length });
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
      <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">
        Export & Share Options
      </h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* JSON Export */}
        <button
          onClick={exportToJSON}
          disabled={isExporting === 'json'}
          className="flex items-center justify-center px-4 py-3 bg-blue-500 hover:bg-blue-600 disabled:bg-blue-300 text-white rounded-lg font-medium transition-colors duration-200"
        >
          {isExporting === 'json' ? (
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
          ) : (
            <span className="mr-2">📄</span>
          )}
          JSON Data
        </button>

        {/* Shell Script */}
        <button
          onClick={exportToShell}
          disabled={isExporting === 'shell'}
          className="flex items-center justify-center px-4 py-3 bg-green-500 hover:bg-green-600 disabled:bg-green-300 text-white rounded-lg font-medium transition-colors duration-200"
        >
          {isExporting === 'shell' ? (
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
          ) : (
            <span className="mr-2">🐚</span>
          )}
          Shell Script
        </button>

        {/* Calendar Export */}
        <button
          onClick={exportToCalendar}
          disabled={isExporting === 'calendar'}
          className="flex items-center justify-center px-4 py-3 bg-purple-500 hover:bg-purple-600 disabled:bg-purple-300 text-white rounded-lg font-medium transition-colors duration-200"
        >
          {isExporting === 'calendar' ? (
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
          ) : (
            <span className="mr-2">📅</span>
          )}
          Calendar
        </button>

        {/* Copy Dates */}
        <button
          onClick={() => copyToClipboard(contributionData.dates.join('\n'), 'dates')}
          data-copy-type="dates"
          className="flex items-center justify-center px-4 py-3 bg-gray-500 hover:bg-gray-600 text-white rounded-lg font-medium transition-colors duration-200"
        >
          <span className="mr-2">📋</span>
          Copy Dates
        </button>

        {/* Share Link */}
        <button
          onClick={generateShareLink}
          data-copy-type="share"
          className="flex items-center justify-center px-4 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-medium transition-colors duration-200"
        >
          <span className="mr-2">🔗</span>
          Share Link
        </button>

        {/* QR Code */}
        <button
          onClick={() => {
            const shareUrl = `${window.location.origin}?share=${btoa(JSON.stringify({
              message,
              startDate: contributionData.startDate,
              dates: contributionData.dates
            }))}`;
            window.open(`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(shareUrl)}`, '_blank');
            analytics.trackEvent('generate_qr_code', { messageLength: message.length });
          }}
          className="flex items-center justify-center px-4 py-3 bg-indigo-500 hover:bg-indigo-600 text-white rounded-lg font-medium transition-colors duration-200"
        >
          <span className="mr-2">📱</span>
          QR Code
        </button>
      </div>

      <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
        <h4 className="font-medium text-gray-800 dark:text-white mb-2">Quick Stats:</h4>
        <div className="grid grid-cols-2 gap-4 text-sm text-gray-600 dark:text-gray-400">
          <div>Total Contributions: <span className="font-semibold">{contributionData.dates.length}</span></div>
          <div>Message Length: <span className="font-semibold">{message.length} chars</span></div>
          <div>Start Date: <span className="font-semibold">{new Date(contributionData.startDate).toLocaleDateString()}</span></div>
          <div>End Date: <span className="font-semibold">{new Date(contributionData.dates[contributionData.dates.length - 1]).toLocaleDateString()}</span></div>
        </div>
      </div>
    </div>
  );
};
