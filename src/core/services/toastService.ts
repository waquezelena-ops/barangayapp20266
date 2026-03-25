/**
 * Global Toast Service
 * 
 * simple event-based trigger for the CustomToast component
 */

type ToastType = 'success' | 'error' | 'info' | 'warning';

interface ToastOptions {
  title?: string;
  message: string;
  description?: string;
  type?: ToastType;
  duration?: number;
}

type Listener = (options: ToastOptions) => void;
let listeners: Listener[] = [];

export const toastService = {
  subscribe: (l: Listener) => {
    listeners.push(l);
    return () => {
      listeners = listeners.filter(item => item !== l);
    };
  },
  show: (options: ToastOptions) => {
    listeners.forEach(l => l({
      type: 'success',
      duration: 3000,
      ...options
    }));
  }
};
