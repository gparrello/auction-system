import axios from 'axios'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// API endpoints
export const authAPI = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  register: (data: any) => api.post('/auth/register', data),
  getMe: () => api.get('/auth/me'),
}

export const auctionAPI = {
  getAuctions: (params?: any) => api.get('/auctions', { params }),
  getAuction: (id: string) => api.get(`/auctions/${id}`),
  createAuction: (data: any) => api.post('/auctions', data),
  updateAuction: (id: string, data: any) => api.put(`/auctions/${id}`, data),
  deleteAuction: (id: string) => api.delete(`/auctions/${id}`),
}

export const bidAPI = {
  placeBid: (auctionId: string, amount: number) =>
    api.post('/bids', { auctionId, amount }),
  getBids: (auctionId: string, params?: any) =>
    api.get(`/bids/auction/${auctionId}`, { params }),
  getMyBids: (params?: any) => api.get('/bids/my-bids', { params }),
}

export const userAPI = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data: any) => api.put('/users/profile', data),
  changePassword: (data: any) => api.put('/users/change-password', data),
  getMyAuctions: (params?: any) => api.get('/users/auctions', { params }),
  getWonAuctions: (params?: any) => api.get('/users/won-auctions', { params }),
}

export const categoryAPI = {
  getCategories: () => api.get('/categories'),
  getCategory: (id: string) => api.get(`/categories/${id}`),
  createCategory: (data: any) => api.post('/categories', data),
  updateCategory: (id: string, data: any) => api.put(`/categories/${id}`, data),
  deleteCategory: (id: string) => api.delete(`/categories/${id}`),
}

export const notificationAPI = {
  getNotifications: (params?: any) => api.get('/notifications', { params }),
  markAsRead: (id: string) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/mark-all-read'),
  getUnreadCount: () => api.get('/notifications/unread-count'),
  deleteNotification: (id: string) => api.delete(`/notifications/${id}`),
}

export const adminAPI = {
  getStats: () => api.get('/admin/stats'),
  getUsers: (params?: any) => api.get('/admin/users', { params }),
  updateUserStatus: (id: string, isActive: boolean) =>
    api.put(`/admin/users/${id}/status`, { isActive }),
  getAuctions: (params?: any) => api.get('/admin/auctions', { params }),
  updateAuctionStatus: (id: string, status: string) =>
    api.put(`/admin/auctions/${id}/status`, { status }),
}