import { useState, useEffect, useCallback, useRef } from 'react'

const WS_URL = 'ws://localhost:3002'

export function useWebSocket() {
  const [connected, setConnected] = useState(false)
  const [lastMessage, setLastMessage] = useState(null)
  const socketRef = useRef(null)
  const reconnectTimeoutRef = useRef(null)

  const connect = useCallback(() => {
    try {
      const socket = new WebSocket(WS_URL)

      socket.onopen = () => {
        console.log('WebSocket connected')
        setConnected(true)
      }

      socket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          setLastMessage(data)
        } catch (e) {
          console.error('WebSocket parse error:', e)
        }
      }

      socket.onclose = () => {
        console.log('WebSocket disconnected')
        setConnected(false)
        
        // Attempt to reconnect after 3 seconds
        reconnectTimeoutRef.current = setTimeout(() => {
          connect()
        }, 3000)
      }

      socket.onerror = (error) => {
        console.error('WebSocket error:', error)
      }

      socketRef.current = socket
    } catch (error) {
      console.error('WebSocket connection error:', error)
      setConnected(false)
    }
  }, [])

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current)
    }
    if (socketRef.current) {
      socketRef.current.close()
      socketRef.current = null
    }
    setConnected(false)
  }, [])

  const sendMessage = useCallback((data) => {
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify(data))
    } else {
      console.warn('WebSocket not connected')
    }
  }, [])

  useEffect(() => {
    connect()
    return () => disconnect()
  }, [connect, disconnect])

  return {
    socket: socketRef.current,
    connected,
    lastMessage,
    sendMessage,
    connect,
    disconnect
  }
}

export default useWebSocket

