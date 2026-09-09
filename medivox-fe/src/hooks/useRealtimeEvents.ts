import { useEffect, useRef, useState } from 'react'
import { useUIStore } from '../store/uistore'
import { playnotificationsound } from '../components/sounds/soundsmanager'
import { api } from '../lib/api'

const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
const WS_URL = `${wsProtocol}//${window.location.host}/ws/events/`
type EventPayload = {
  type: string
  data: any
}

export function useRealtimeEvents(onEvent?: (event: EventPayload) => void) {
  const [isConnected, setIsConnected] = useState(false)
  const wsRef = useRef<WebSocket | null>(null)
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const onEventRef = useRef(onEvent)
  const { addToast } = useUIStore()

  useEffect(() => {
    onEventRef.current = onEvent
  }, [onEvent])

  useEffect(() => {
    let active = true
    const connect = async () => {
      if (!active) return

      let token = null
      try {
        const res = await api.get('/auth/ws-ticket/')
        token = res.data.ticket
      } catch (err) {
        console.error("Failed to get WS ticket", err)
        // Retry after delay
        if (active) {
          reconnectTimeoutRef.current = setTimeout(() => connect(), 3000)
        }
        return
      }

      const url = token ? `${WS_URL}?token=${token}` : WS_URL
      
      const ws = new WebSocket(url)
      wsRef.current = ws

      ws.onopen = () => {
        if (active) {
          setIsConnected(true)
          if (reconnectTimeoutRef.current) {
            clearTimeout(reconnectTimeoutRef.current)
            reconnectTimeoutRef.current = null
          }
        }
      }

      ws.onmessage = (event) => {
        if (!active) return
        try {
          const payload = JSON.parse(event.data) as EventPayload
          
          if (payload.type === 'connection.established') {
            console.log('Real-time events connected.')
            return
          }

          if (onEventRef.current) {
            onEventRef.current(payload)
          }

          // Trigger ring for relevant updates
          if (
            payload.type.startsWith('appointment.') ||
            payload.type.startsWith('patient.') ||
            payload.type.startsWith('queue.')
          ) {
            playnotificationsound()
          }

          // Generic handling for appointment updates
          if (payload.type === 'appointment.updated' || payload.type === 'appointment.created') {
            const time = new Intl.DateTimeFormat('en-IN', { timeStyle: 'short' }).format(new Date(payload.data.starts_at))
            const msg = `Appointment with ${payload.data.patient_name} ${payload.type === 'appointment.created' ? 'created for' : 'moved to'} ${time}.`
            addToast(msg, 'success')
          }

          // Generic handling for patient updates
          if (payload.type === 'patient.created') {
            addToast(`New patient ${payload.data.full_name} registered successfully.`, 'success')
          } else if (payload.type === 'patient.updated') {
            addToast(`Patient chart for ${payload.data.full_name} was updated.`, 'info')
          }

        } catch (e) {
          console.error('Failed to parse websocket message', e)
        }
      }

      ws.onclose = () => {
        if (active) {
          setIsConnected(false)
          // Attempt to reconnect after 3 seconds
          reconnectTimeoutRef.current = setTimeout(() => connect(), 3000)
        }
      }

      ws.onerror = (err) => {
        console.error('WebSocket error:', err)
        ws.close()
      }
    }

    connect()

    return () => {
      active = false
      if (reconnectTimeoutRef.current) clearTimeout(reconnectTimeoutRef.current)
      if (wsRef.current) {
        wsRef.current.close()
      }
    }
  }, [addToast])

  return { isConnected }
}
