import React from 'react';

interface GridPreviewProps {
  grid: number[][];
  startDate: string;
}

export const GridPreview: React.FC<GridPreviewProps> = ({ grid, startDate }) => {
  const getDateForCell = (row: number, col: number): string => {
    const start = new Date(startDate);
    const targetDate = new Date(start);
    targetDate.setDate(start.getDate() + col * 7 + row);
    return targetDate.toISOString().slice(0, 10);
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-4 text-center">
        Contribution Pattern Preview
      </h2>
      
      <div className="flex justify-center mb-4">
        <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${grid[0]?.length || 0}, 1fr)` }}>
          {grid.map((row, rowIndex) => 
            row.map((cell, colIndex) => (
              <div
                key={`${rowIndex}-${colIndex}`}
                className={`
                  w-4 h-4 rounded-sm border border-gray-200
                  ${cell === 1 
                    ? 'bg-github-green-200 hover:bg-github-green-300' 
                    : 'bg-gray-100 hover:bg-gray-200'
                  }
                  transition-colors duration-150 cursor-pointer
                `}
                title={cell === 1 
                  ? `${formatDate(getDateForCell(rowIndex, colIndex))} (${getDateForCell(rowIndex, colIndex)})`
                  : `${formatDate(getDateForCell(rowIndex, colIndex))} - No contribution needed`
                }
              />
            ))
          )}
        </div>
      </div>

      <div className="text-center text-sm text-gray-600">
        <p className="mb-2">
          <span className="inline-block w-4 h-4 bg-github-green-200 rounded-sm mr-2"></span>
          Contribution needed
        </p>
        <p>
          <span className="inline-block w-4 h-4 bg-gray-100 border border-gray-200 rounded-sm mr-2"></span>
          No contribution needed
        </p>
      </div>

      <div className="mt-4 p-3 bg-blue-50 rounded-lg">
        <p className="text-sm text-blue-800">
          <strong>Tip:</strong> Hover over the squares to see the exact dates. 
          Green squares indicate when you should make GitHub contributions to spell out your message.
        </p>
      </div>
    </div>
  );
};
