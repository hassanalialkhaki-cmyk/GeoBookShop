import User from '../models/User.js';

// authController.js (Refactored)
import AuthService from './authService.js';
import ResponseFactory from './responseFactory.js';

export const registerUser = async (req, res) => {
  try {
    const service = AuthService.createService('register');
    const result = await service.execute(req.body);
    
    const response = ResponseFactory.createResponse('auth', result);
    response.send(res);
  } catch (error) {
    const response = ResponseFactory.createResponse('error', {
      status: error.status || 400,
      message: error.message
    });
    response.send(res);
  }
};

export const loginUser = async (req, res) => {
  try {
    const service = AuthService.createService('login');
    const result = await service.execute(req.body);
    
    const response = ResponseFactory.createResponse('auth', result);
    response.send(res);
  } catch (error) {
    const response = ResponseFactory.createResponse('error', {
      status: error.status || 401,
      message: error.message
    });
    response.send(res);
  }
};

export const logoutUser = async (req, res) => {
  try {
    const service = AuthService.createService('logout');
    const result = await service.execute();
    
    res.clearCookie('refreshToken');
    
    const response = ResponseFactory.createResponse('success', result);
    response.send(res);
  } catch (error) {
    const response = ResponseFactory.createResponse('error', {
      status: 500,
      message: error.message
    });
    response.send(res);
  }
};

export const refreshToken = async (req, res) => {
  try {
    const service = AuthService.createService('refresh');
    const result = await service.execute({
      refreshToken: req.cookies.refreshToken
    });
    
    const response = ResponseFactory.createResponse('success', {
      payload: result
    });
    response.send(res);
  } catch (error) {
    const response = ResponseFactory.createResponse('error', {
      status: 401,
      message: error.message
    });
    response.send(res);
  }
};