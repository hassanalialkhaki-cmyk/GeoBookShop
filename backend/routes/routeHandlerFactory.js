// routeHandlerFactory.js
class RouteHandlerFactory {
  static createHandler(type, service) {
    const handlers = {
      create: () => new CreateHandler(service),
      read: () => new ReadHandler(service),
      update: () => new UpdateHandler(service),
      delete: () => new DeleteHandler(service),
      list: () => new ListHandler(service)
    };

    const handler = handlers[type];
    if (!handler) {
      throw new Error(`Unknown handler type: ${type}`);
    }

    return handler();
  }
}

class BaseHandler {
  constructor(service) {
    this.service = service;
  }

  async handle(req, res) {
    throw new Error('handle() must be implemented');
  }

  sendSuccess(res, data, status = 200) {
    return res.status(status).json(data);
  }

  sendError(res, error, status = 500) {
    console.error(error.message);
    return res.status(status).json({ 
      message: error.message || 'An error occurred' 
    });
  }
}

class CreateHandler extends BaseHandler {
  async handle(req, res) {
    try {
      const result = await this.service.create(req.body, req.user);
      return this.sendSuccess(res, result, 201);
    } catch (error) {
      const status = error.status || 400;
      return this.sendError(res, error, status);
    }
  }
}

class ReadHandler extends BaseHandler {
  async handle(req, res) {
    try {
      const result = await this.service.findById(req.params.id);
      if (!result) {
        return this.sendError(res, new Error('Resource not found'), 404);
      }
      return this.sendSuccess(res, result);
    } catch (error) {
      return this.sendError(res, error);
    }
  }
}

class ListHandler extends BaseHandler {
  async handle(req, res) {
    try {
      const result = await this.service.findAll(req.query);
      return this.sendSuccess(res, result);
    } catch (error) {
      return this.sendError(res, error);
    }
  }
}

class UpdateHandler extends BaseHandler {
  async handle(req, res) {
    try {
      const result = await this.service.update(
        req.params.id, 
        req.body, 
        req.user
      );
      if (!result) {
        return this.sendError(res, new Error('Resource not found'), 404);
      }
      return this.sendSuccess(res, result);
    } catch (error) {
      const status = error.status || 400;
      return this.sendError(res, error, status);
    }
  }
}

class DeleteHandler extends BaseHandler {
  async handle(req, res) {
    try {
      const result = await this.service.delete(req.params.id, req.user);
      if (!result) {
        return this.sendError(res, new Error('Resource not found'), 404);
      }
      return this.sendSuccess(res, { 
        message: 'Resource deleted successfully' 
      });
    } catch (error) {
      const status = error.status || 400;
      return this.sendError(res, error, status);
    }
  }
}

export default RouteHandlerFactory;