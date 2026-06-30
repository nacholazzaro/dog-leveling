export function createTheme(darkMode) {
  return {
    darkMode,
    bg: darkMode ? '#0B1020' : '#FFF7ED',
    card: darkMode ? '#111827' : '#FFFFFF',
    card2: darkMode ? '#172033' : '#FFF1F2',
    text: darkMode ? '#F9FAFB' : '#1F2937',
    muted: darkMode ? '#A7B0C0' : '#6B7280',
    border: darkMode ? '#2C3650' : '#F3D5CF',
    primary: '#8B5CF6',
    primary2: '#EC4899',
    success: '#10B981',
    warning: '#F59E0B',
    danger: '#EF4444',
    chip: darkMode ? '#252F49' : '#FDE68A',
    shadow: darkMode ? '#000000' : '#B45309'
  };
}
