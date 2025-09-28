// Mock Firebase Auth service
class AuthService {
  constructor() {
    this.users = [
      {
        id: '1',
        email: 'admin@traffic.com',
        password: 'admin123',
        role: 'admin',
        name: 'Admin User'
      },
      {
        id: '2',
        email: 'user@traffic.com',
        password: 'user123',
        role: 'user',
        name: 'Regular User'
      }
    ];
    this.currentUser = null;
  }

  login(email, password) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const user = this.users.find(u => u.email === email && u.password === password);
        if (user) {
          this.currentUser = { ...user };
          localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
          resolve(this.currentUser);
        } else {
          reject(new Error('Invalid email or password'));
        }
      }, 1000);
    });
  }

  loginWithGoogle() {
    return new Promise((resolve) => {
      setTimeout(() => {
        const googleUser = {
          id: 'google-1',
          email: 'googleuser@traffic.com',
          role: 'user',
          name: 'Google User'
        };
        this.currentUser = googleUser;
        localStorage.setItem('currentUser', JSON.stringify(googleUser));
        resolve(googleUser);
      }, 1000);
    });
  }

  logout() {
    this.currentUser = null;
    localStorage.removeItem('currentUser');
  }

  getCurrentUser() {
    if (this.currentUser) return this.currentUser;
    
    const saved = localStorage.getItem('currentUser');
    if (saved) {
      this.currentUser = JSON.parse(saved);
      return this.currentUser;
    }
    return null;
  }

  isAdmin() {
    const user = this.getCurrentUser();
    return user && user.role === 'admin';
  }
}

export const authService = new AuthService();