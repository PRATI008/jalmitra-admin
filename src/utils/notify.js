import { createElement as h } from 'react';
import { toast } from 'react-toastify';

export const showSuccess = (message) => toast.success(message);
export const showError = (message) => toast.error(message);
export const showWarning = (message) => toast.warn(message);

// Toastify has no confirm popup, so this shows a toast with two buttons.
export const confirmAction = (title, text, confirmText = 'Yes, continue') =>
  new Promise((resolve) => {
    let answered = false;
    const answer = (closeToast, isConfirmed) => {
      answered = true;
      resolve({ isConfirmed });
      closeToast();
    };
    toast(
      ({ closeToast }) =>
        h('div', { className: 'confirm-toast' },
          h('strong', null, title),
          h('p', null, text),
          h('div', { className: 'confirm-toast-actions' },
            h('button', { type: 'button', className: 'confirm-no', onClick: () => answer(closeToast, false) }, 'No'),
            h('button', { type: 'button', className: 'confirm-yes', onClick: () => answer(closeToast, true) }, confirmText))),
      {
        position: 'top-center',
        autoClose: false,
        closeOnClick: false,
        draggable: false,
        onClose: () => { if (!answered) resolve({ isConfirmed: false }); },
      }
    );
  });
