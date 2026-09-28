import { useContext } from 'react';
import { AlertContext } from './AlertContext';

export function useAlerts() {
  const value = useContext(AlertContext);
  if (!value) throw new Error('useAlerts must be used inside AlertProvider.');
  return value;
}
