import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useSocket } from '@/context/SocketContext';
import api from '@/api';

interface NotificationPayload {
  type?: string;
}

export function useUnreadCount() {
  const { isAuthenticated } = useAuth();
  const { socket } = useSocket();
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [unreadMessages, setUnreadMessages] = useState(0);

  useEffect(() => {
    if (!isAuthenticated) {
      setUnreadNotifications(0);
      setUnreadMessages(0);
      return;
    }

    const fetchCounts = async () => {
      try {
        const [notifRes, msgRes] = await Promise.all([
          api.get('/notifications/unread-count'),
          api.get('/conversations/unread-count'),
        ]);
        setUnreadNotifications(notifRes.data.count || 0);
        setUnreadMessages(msgRes.data.count || 0);
      } catch (error) {
        console.error('useUnreadCount: Failed to fetch unread counts', error);
      }
    };

    fetchCounts();
  }, [isAuthenticated]);

  useEffect(() => {
    if (!socket) return;

    const handleNotification = (notification: NotificationPayload) => {
      if (notification.type === 'NEW_MESSAGE') {
        setUnreadMessages((prev) => prev + 1);
      } else {
        setUnreadNotifications((prev) => prev + 1);
      }
    };

    socket.on('new_notification', handleNotification);

    return () => {
      socket.off('new_notification', handleNotification);
    };
  }, [socket]);

  return {
    unreadNotifications,
    unreadMessages,
    setUnreadNotifications,
    setUnreadMessages,
  };
}
