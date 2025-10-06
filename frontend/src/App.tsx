import { Routes, Route } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { SocketProvider } from './contexts/SocketContext'
import { ProtectedRoute } from './components/ProtectedRoute'
import { Layout } from './components/Layout'
import { Home } from './pages/Home'
import { Login } from './pages/Login'
import { Register } from './pages/Register'
import { AuctionDetail } from './pages/AuctionDetail'
import { CreateAuction } from './pages/CreateAuction'
import { Profile } from './pages/Profile'
import { MyAuctions } from './pages/MyAuctions'
import { MyBids } from './pages/MyBids'
import { WonAuctions } from './pages/WonAuctions'
import { AdminDashboard } from './pages/AdminDashboard'
import { AdminUsers } from './pages/AdminUsers'
import { AdminAuctions } from './pages/AdminAuctions'
import { AdminCategories } from './pages/AdminCategories'

function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <Layout>
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/auction/:id" element={<AuctionDetail />} />
            
            {/* Protected routes */}
            <Route path="/create-auction" element={
              <ProtectedRoute>
                <CreateAuction />
              </ProtectedRoute>
            } />
            <Route path="/profile" element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            } />
            <Route path="/my-auctions" element={
              <ProtectedRoute>
                <MyAuctions />
              </ProtectedRoute>
            } />
            <Route path="/my-bids" element={
              <ProtectedRoute>
                <MyBids />
              </ProtectedRoute>
            } />
            <Route path="/won-auctions" element={
              <ProtectedRoute>
                <WonAuctions />
              </ProtectedRoute>
            } />
            
            {/* Admin routes */}
            <Route path="/admin" element={
              <ProtectedRoute requireAdmin>
                <AdminDashboard />
              </ProtectedRoute>
            } />
            <Route path="/admin/users" element={
              <ProtectedRoute requireAdmin>
                <AdminUsers />
              </ProtectedRoute>
            } />
            <Route path="/admin/auctions" element={
              <ProtectedRoute requireAdmin>
                <AdminAuctions />
              </ProtectedRoute>
            } />
            <Route path="/admin/categories" element={
              <ProtectedRoute requireAdmin>
                <AdminCategories />
              </ProtectedRoute>
            } />
          </Routes>
        </Layout>
      </SocketProvider>
    </AuthProvider>
  )
}

export default App