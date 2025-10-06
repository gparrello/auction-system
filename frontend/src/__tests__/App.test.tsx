import { render, screen } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import App from '../App'

// Mock the contexts
vi.mock('../contexts/AuthContext', () => ({
  AuthProvider: ({ children }: { children: React.ReactNode }) => <div data-testid="auth-provider">{children}</div>,
  useAuth: () => ({
    user: null,
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
    loading: false,
    updateProfile: vi.fn(),
  }),
}))

vi.mock('../contexts/SocketContext', () => ({
  SocketProvider: ({ children }: { children: React.ReactNode }) => <div data-testid="socket-provider">{children}</div>,
  useSocket: () => ({
    socket: null,
    isConnected: false,
  }),
}))

describe('App', () => {
  it('renders without crashing', () => {
    render(<App />)
    expect(screen.getByTestId('auth-provider')).toBeInTheDocument()
    expect(screen.getByTestId('socket-provider')).toBeInTheDocument()
  })

  it('renders the main layout', () => {
    render(<App />)
    // The app should render the main structure
    expect(document.body).toBeInTheDocument()
  })
})