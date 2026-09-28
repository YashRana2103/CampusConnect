import { createContext, useEffect, useState } from 'react';

const ThemeContext = createContext(null);
export { ThemeContext };

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => localStorage.getItem('cc_theme') || 'light');

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    localStorage.setItem('cc_theme', theme);
  }, [theme]);

  function toggleTheme() { setTheme((current) => current === 'dark' ? 'light' : 'dark'); }

  return <ThemeContext.Provider value={{ theme, toggleTheme }}>{children}</ThemeContext.Provider>;
}
