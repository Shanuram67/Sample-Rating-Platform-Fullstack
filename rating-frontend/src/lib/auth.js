
export const auth = {
  getToken: () => localStorage.getItem('token'),
  setToken: (t) => localStorage.setItem('token', t),
  clear: () => { localStorage.removeItem('token'); localStorage.removeItem('user'); },
  getUser: () => JSON.parse(localStorage.getItem('user') || 'null'),
  setUser: (u) => localStorage.setItem('user', JSON.stringify(u)),
  isLoggedIn: () => !!localStorage.getItem('token'),
};
