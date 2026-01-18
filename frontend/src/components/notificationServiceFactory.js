class NotificationServiceFactory {
  static createService(type, enqueueSnackbar) {
    const services = {
      snackbar: () => new SnackbarNotificationService(enqueueSnackbar),
      console: () => new ConsoleNotificationService()
    };

    const service = services[type];
    if (!service) {
      throw new Error(`Unknown notification service: ${type}`);
    }

    return service();
  }
}

class NotificationService {
  success(message) {
    throw new Error('success() must be implemented');
  }

  error(message) {
    throw new Error('error() must be implemented');
  }

  info(message) {
    throw new Error('info() must be implemented');
  }

  warning(message) {
    throw new Error('warning() must be implemented');
  }
}

class SnackbarNotificationService extends NotificationService {
  constructor(enqueueSnackbar) {
    super();
    this.enqueueSnackbar = enqueueSnackbar;
  }

  success(message) {
    this.enqueueSnackbar(message, { variant: 'success' });
  }

  error(message) {
    this.enqueueSnackbar(message, { variant: 'error' });
  }

  info(message) {
    this.enqueueSnackbar(message, { variant: 'info' });
  }

  warning(message) {
    this.enqueueSnackbar(message, { variant: 'warning' });
  }
}

class ConsoleNotificationService extends NotificationService {
  success(message) {
    console.log('✓ Success:', message);
  }

  error(message) {
    console.error('✗ Error:', message);
  }

  info(message) {
    console.info('ℹ Info:', message);
  }

  warning(message) {
    console.warn('⚠ Warning:', message);
  }
}

export default NotificationServiceFactory;