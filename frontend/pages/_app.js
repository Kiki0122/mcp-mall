import { useEffect, useState, createContext, useContext } from 'react';
import '@/styles/globals.css';

// Simple theme context so any component can read/toggle dark mode
const ThemeContext = createContext({ dark: false, toggle: () => {} });
export const useTheme = () => useContext(ThemeContext);

export default function App({ Component, pageProps }) {
  const [dark, setDark] = useState(false);

  // Load saved preference on first mount
  useEffect(() => {
    const saved = window.localStorage.getItem('mcp-mall-theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    setDark(saved ? saved === 'dark' : prefersDark);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    window.localStorage.setItem('mcp-mall-theme', dark ? 'dark' : 'light');
  }, [dark]);

  return (
    <ThemeContext.Provider value={{ dark, toggle: () => setDark((d) => !d) }}>
      <Component {...pageProps} />
    </ThemeContext.Provider>
  );
}
