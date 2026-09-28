import { createContext, useCallback, useState } from 'react';

const AlertContext = createContext(null);
export { AlertContext };

let nextAlertId = 1;

export function AlertProvider({ children }) {
  const [alerts, setAlerts] = useState([]);
  const showAlert = useCallback((message, tone = 'success') => {
    const id = nextAlertId++;
    setAlerts((items) => [...items, { id, message, tone }]);
    window.setTimeout(() => setAlerts((items) => items.filter((item) => item.id !== id)), 3800);
  }, []);
  const dismissAlert = useCallback((id) => setAlerts((items) => items.filter((item) => item.id !== id)), []);

  return <AlertContext.Provider value={{ showAlert }}>
    {children}
    <div className="alert-stack" aria-live="polite">
      {alerts.map((alert) => <div key={alert.id} className={`app-alert ${alert.tone}`}><span>{alert.tone === 'success' ? '✓' : alert.tone === 'warning' ? '!' : 'i'}</span><p>{alert.message}</p><button onClick={() => dismissAlert(alert.id)} aria-label="Dismiss alert">×</button></div>)}
    </div>
  </AlertContext.Provider>;
}
