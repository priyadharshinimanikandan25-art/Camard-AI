import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import {
  getNotifications,
  getUnreadNotifications,
  getNotificationStats,
  markNotificationAsRead,
  markAllAsRead,
  deleteNotification,
  connectSSE,
  disconnectSSE,
} from '../services/notificationService';
import { AuthContext } from './AuthContext';

const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
  const authContext = useContext(AuthContext);
  const user = authContext?.user;
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isConnected, setIsConnected] = useState(false);
  const [loading, setLoading] = useState(true);

  // Fetch initial notifications
  const fetchNotifications = useCallback(async () => {
    if (!user?.id) {
      setLoading(false);
      return;
    }
    
    try {
      setLoading(true);
      const unread = await getUnreadNotifications(user.id);
      const stats = await getNotificationStats(user.id);
      
      setNotifications(unread || []);
      setUnreadCount(stats.unread || 0);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Handle new notification from SSE
  const handleNewNotification = useCallback((data) => {
    setNotifications((prev) => [data, ...prev]);
    setUnreadCount((prev) => prev + 1);
    
    // Show toast for high severity notifications
    if (data.severity === 'HIGH' || data.severity === 'CRITICAL') {
      toast.error(`🚨 ${data.title}: ${data.message}`, {
        duration: 5000,
        position: 'top-right',
      });
    }
  }, []);

  // Mark notification as read
  const markRead = useCallback(async (notificationId) => {
    try {
      await markNotificationAsRead(notificationId);
      setNotifications((prev) =>
        prev.map((n) =>
          n.id === notificationId ? { ...n, status: 'READ' } : n
        )
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Error marking notification as read:', error);
      toast.error('Failed to mark notification as read');
    }
  }, []);

  // Mark all as read
  const markAllRead = useCallback(async () => {
    if (!user?.id) return;
    
    try {
      await markAllAsRead(user.id);
      setNotifications((prev) =>
        prev.map((n) => ({ ...n, status: 'READ' }))
      );
      setUnreadCount(0);
      toast.success('All notifications marked as read');
    } catch (error) {
      console.error('Error marking all as read:', error);
      toast.error('Failed to mark all as read');
    }
  }, [user?.id]);

  // Delete notification
  const deleteNotif = useCallback(async (notificationId) => {
    try {
      // Check if the notification was unread before deletion
      const wasUnread = notifications.find((n) => n.id === notificationId)?.status === 'UNREAD';
      
      await deleteNotification(notificationId);
      
      // Remove from state
      setNotifications((prev) => prev.filter((n) => n.id !== notificationId));
      
      // Update unread count if it was unread
      if (wasUnread) {
        setUnreadCount((prev) => Math.max(0, prev - 1));
      }
    } catch (error) {
      console.error('Error deleting notification:', error);
      toast.error('Failed to delete notification');
    }
  }, [notifications]);

  // Connect to SSE
  useEffect(() => {
    if (!user?.id) {
      setLoading(false);
      return;
    }

    let mounted = true;

    const setupSSE = async () => {
      try {
        await connectSSE(
          user.id,
          (data) => {
            if (mounted) {
              handleNewNotification(data);
            }
          },
          () => {
            if (mounted) {
              setIsConnected(false);
            }
          }
        );
        
        if (mounted) {
          setIsConnected(true);
        }
      } catch (error) {
        console.error('Failed to connect to SSE:', error);
        if (mounted) {
          setIsConnected(false);
        }
      }
    };

    // Fetch initial notifications
    fetchNotifications();
    
    // Setup SSE connection
    setupSSE();

    return () => {
      mounted = false;
      disconnectSSE();
    };
  }, [user?.id, fetchNotifications, handleNewNotification]);

  const value = {
    notifications,
    unreadCount,
    isConnected,
    loading,
    fetchNotifications,
    markRead,
    markAllRead,
    deleteNotif,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error(
      'useNotifications must be used within a NotificationProvider'
    );
  }
  return context;
};


