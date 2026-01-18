import React from 'react';

class ConfirmationDialogFactory {
  static createDialog(type, props) {
    const dialogs = {
      delete: () => <DeleteConfirmationDialog {...props} />,
      warning: () => <WarningConfirmationDialog {...props} />,
      info: () => <InfoConfirmationDialog {...props} />
    };

    const dialog = dialogs[type];
    if (!dialog) {
      throw new Error(`Unknown dialog type: ${type}`);
    }

    return dialog();
  }
}

const BaseConfirmationDialog = ({ 
  title, 
  message, 
  confirmText, 
  cancelText, 
  onConfirm, 
  onCancel,
  confirmButtonClass,
  children 
}) => {
  return (
    <div className='flex flex-col items-center border-2 border-sky-400 rounded-xl w-[600px] p-8 mx-auto'>
      {children || (
        <>
          <h3 className='text-2xl mb-4 text-center'>{title}</h3>
          {message && <p className='text-gray-600 mb-6 text-center'>{message}</p>}
        </>
      )}
      
      <div className='flex gap-4 w-full'>
        {onCancel && (
          <button
            className='p-4 bg-gray-400 text-white flex-1 rounded hover:bg-gray-500 transition-colors'
            onClick={onCancel}
          >
            {cancelText || 'Cancel'}
          </button>
        )}
        <button
          className={confirmButtonClass || 'p-4 bg-red-600 text-white flex-1 rounded hover:bg-red-700 transition-colors'}
          onClick={onConfirm}
        >
          {confirmText || 'Confirm'}
        </button>
      </div>
    </div>
  );
};

const DeleteConfirmationDialog = (props) => {
  return (
    <BaseConfirmationDialog
      title="Delete Book"
      message="Are you sure you want to delete this book? This action cannot be undone."
      confirmText="Yes, Delete it"
      confirmButtonClass="p-4 bg-red-600 text-white flex-1 rounded hover:bg-red-700 transition-colors"
      {...props}
    />
  );
};

const WarningConfirmationDialog = (props) => {
  return (
    <BaseConfirmationDialog
      confirmButtonClass="p-4 bg-yellow-600 text-white flex-1 rounded hover:bg-yellow-700 transition-colors"
      {...props}
    />
  );
};

const InfoConfirmationDialog = (props) => {
  return (
    <BaseConfirmationDialog
      confirmButtonClass="p-4 bg-blue-600 text-white flex-1 rounded hover:bg-blue-700 transition-colors"
      {...props}
    />
  );
};

export { ConfirmationDialogFactory, DeleteConfirmationDialog };