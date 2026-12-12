import Swal from 'sweetalert2';

export const Toast = Swal.mixin({
  toast: true,
  position: 'top-end',
  showConfirmButton: false,
  timer: 2200,
  timerProgressBar: true,
  didOpen: (toast) => {
    toast.onmouseenter = Swal.stopTimer;
    toast.onmouseleave = Swal.resumeTimer;
  }
});

export const showSuccess = (title) => Toast.fire({ icon: 'success', title });
export const showError = (title) => Toast.fire({ icon: 'error', title });
export const showWarning = (title) => Toast.fire({ icon: 'warning', title });

export const confirmAction = (title, text, confirmText = 'Yes, continue') =>
  Swal.fire({
    icon: 'question',
    title,
    text,
    showCancelButton: true,
    confirmButtonColor: '#0a8fda',
    cancelButtonColor: '#647d96',
    confirmButtonText: confirmText
  });

