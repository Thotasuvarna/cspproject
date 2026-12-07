import { useState } from 'react';

export const useConfirmDialog = () => {
  const [confirmState, setConfirmState] = useState({
    isOpen: false,
    title: '',
    message: '',
    confirmLabel: 'Delete',
    onConfirm: null,
  });

  const askConfirmation = ({ title, message, confirmLabel = 'Delete', onConfirm }) => {
    setConfirmState({
      isOpen: true,
      title,
      message,
      confirmLabel,
      onConfirm,
    });
  };

  const closeConfirmation = () => {
    setConfirmState((prev) => ({ ...prev, isOpen: false, onConfirm: null }));
  };

  return {
    confirmState,
    askConfirmation,
    closeConfirmation,
  };
};
