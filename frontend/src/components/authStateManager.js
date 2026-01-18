class AuthStateManager {
  static setAuth(token, user) {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
  }

  static clearAuth() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }

  static getToken() {
    return localStorage.getItem('token');
  }

  static getUser() {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  }

  static isAuthenticated() {
    return !!(this.getToken() && this.getUser());
  }

  static getUserRole() {
    const user = this.getUser();
    return user?.role || null;
  }

  static isAdmin() {
    return this.getUserRole() === 'admin';
  }

  static isSeller() {
    return ['admin', 'seller'].includes(this.getUserRole());
  }

  static updateUser(updatedUser) {
    const currentUser = this.getUser();
    if (currentUser) {
      const mergedUser = { ...currentUser, ...updatedUser };
      localStorage.setItem('user', JSON.stringify(mergedUser));
    }
  }
}

export default AuthStateManager;