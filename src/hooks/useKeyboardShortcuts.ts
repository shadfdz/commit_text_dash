import { useEffect } from 'react';

interface KeyboardShortcut {
  key: string;
  ctrlKey?: boolean;
  shiftKey?: boolean;
  altKey?: boolean;
  action: () => void;
  description: string;
}

export const useKeyboardShortcuts = (shortcuts: KeyboardShortcut[]) => {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const matchingShortcut = shortcuts.find(shortcut => {
        return (
          shortcut.key.toLowerCase() === event.key.toLowerCase() &&
          !!shortcut.ctrlKey === event.ctrlKey &&
          !!shortcut.shiftKey === event.shiftKey &&
          !!shortcut.altKey === event.altKey
        );
      });

      if (matchingShortcut) {
        event.preventDefault();
        matchingShortcut.action();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [shortcuts]);
};

export const useKeyboardShortcutsHelp = () => {
  const shortcuts = [
    { key: 'Enter', description: 'Generate contribution plan', ctrlKey: true },
    { key: 'r', description: 'Reset application', ctrlKey: true },
    { key: 'a', description: 'Open analytics dashboard', ctrlKey: true },
    { key: 'e', description: 'Export options', ctrlKey: true },
    { key: 't', description: 'Toggle theme', ctrlKey: true },
    { key: '?', description: 'Show keyboard shortcuts', ctrlKey: true },
    { key: 'Escape', description: 'Close modals/dialogs' }
  ];

  return shortcuts;
};
