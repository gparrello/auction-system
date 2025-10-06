import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { io, Socket } from 'socket.io-client'
import { useAuth } from './AuthContext'
import toast from 'react-hot-toast'

interface SocketContextType {
  socket: Socket | null
  isConnected: boolean
}

const SocketContext = createContext<SocketContextType | undefined>(undefined)

export const useSocket = () => {
  const context = useContext(SocketContext)
  if (context === undefined) {
    throw new Error('useSocket must be used within a SocketProvider')
  }
  return context
}

interface SocketProviderProps {
  children: ReactNode
}

export const SocketProvider: React.FC<SocketProviderProps> = ({ children }) => {
  const [socket, setSocket] = useState<Socket | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const { user } = useAuth()

  useEffect(() => {
    if (user) {
      const newSocket = io(import.meta.env.VITE_API_URL || 'http://localhost:3001', {
        transports: ['websocket', 'polling']
      })

      newSocket.on('connect', () => {
        console.log('Connected to server')
        setIsConnected(true)
        
        // Join user room for notifications
        newSocket.emit('joinUser', user.id)
      })

      newSocket.on('disconnect', () => {
        console.log('Disconnected from server')
        setIsConnected(false)
      })

      newSocket.on('connect_error', (error) => {
        console.error('Connection error:', error)
        setIsConnected(false)
      })

      // Listen for notifications
      newSocket.on('notification', (notification) => {
        toast.success(notification.title, {
          description: notification.message,
          duration: 5000
        })
      })

      // Listen for auction updates
      newSocket.on('auctionUpdated', (data) => {
        // This will be handled by individual components
        console.log('Auction updated:', data)
      })

      // Listen for bid updates
      newSocket.on('bidPlaced', (data) => {
        // This will be handled by auction detail components
        console.log('Bid placed:', data)
      })

      // Listen for auction ending
      newSocket.on('auctionEnding', (data) => {
        toast.error(`Auction ending soon: ${data.message}`, {
          duration: 10000
        })
      })

      // Listen for auction ended
      newSocket.on('auctionEnded', (data) => {
        toast.success('Auction ended!', {
          description: `Final price: $${data.finalPrice?.toFixed(2)}`
        })
      })

      // Listen for auction won
      newSocket.on('auctionWon', (data) => {
        toast.success('Congratulations! You won!', {
          description: `${data.auctionTitle} - $${data.finalPrice?.toFixed(2)}`
        })
      })

      // Listen for auction sold
      newSocket.on('auctionSold', (data) => {
        toast.success('Your auction sold!', {
          description: `${data.auctionTitle} - $${data.finalPrice?.toFixed(2)}`
        })
      })

      setSocket(newSocket)

      return () => {
        newSocket.close()
        setSocket(null)
        setIsConnected(false)
      }
    } else {
      if (socket) {
        socket.close()
        setSocket(null)
        setIsConnected(false)
      }
    }
  }, [user])

  const value = {
    socket,
    isConnected
  }

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  )
}