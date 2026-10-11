import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api/v1/notifications';

// REST API calls
export const getNotifications = async (userId) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/user/${userId}`);
    return response.data.data || [];
  } catch (error) {
    console.error('Error fetching notifications:', error);
    throw error;
  }
};

export const getUnreadNotifications = async (userId) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/user/${userId}/unread`);
    return response.data.data || [];
  } catch (error) {
    console.error('Error fetching unread notifications:', error);
    throw error;
  }
};

export const getNotificationStats = async (userId) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/user/${userId}/stats`);
    return response.data.data || { total: 0, unread: 0, read: 0 };
  } catch (error) {
    console.error('Error fetching notification stats:', error);
    throw error;
  }
};

export const markNotificationAsRead = async (notificationId) => {
  try {
    const response = await axios.put(`${API_BASE_URL}/${notificationId}/mark-read`);
    return response.data.data;
  } catch (error) {
    console.error('Error marking notification as read:', error);
    throw error;
  }
};

export const markAllAsRead = async (userId) => {
  try {
    const response = await axios.put(`${API_BASE_URL}/user/${userId}/mark-all-read`);
    return response.data;
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
    throw error;
  }
};

export const deleteNotification = async (notificationId) => {
  try {
    const response = await axios.delete(`${API_BASE_URL}/${notificationId}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting notification:', error);
    throw error;
  }
};

// SSE Connection
let eventSource = null;
let reconnectAttempt = 0;
let reconnectTimeout = null;

const MAX_RECONNECT_DELAY = 30000; // 30 seconds

export const connectSSE = (userId, onMessage, onError) => {
  return new Promise((resolve, reject) => {
    try {
      const sseUrl = `${API_BASE_URL}/stream?userId=${userId}`;
      
      eventSource = new EventSource(sseUrl);
      
      eventSource.addEventListener('connect', (event) => {
        console.log('SSE Connected:', event.data);
        reconnectAttempt = 0;
        resolve({ eventSource, disconnect: disconnectSSE });
      });
      
      eventSource.addEventListener('notification', (event) => {
        try {
          const data = JSON.parse(event.data);
          console.log('Notification received:', data);
          onMessage(data);
        } catch (e) {
          console.error('Error parsing notification:', e);
        }
      });
      
      eventSource.addEventListener('error', (error) => {
        console.error('SSE Error:', error);
        handleSSEError(userId, onMessage, onError);
      });
      
      eventSource.onerror = () => {
        console.error('EventSource error');
        handleSSEError(userId, onMessage, onError);
      };
      
    } catch (error) {
      console.error('Error connecting to SSE:', error);
      reject(error);
    }
  });
};

const handleSSEError = (userId, onMessage, onError) => {
  if (onError) onError();
  
  // Exponential backoff reconnection
  const delay = Math.min(1000 * Math.pow(2, reconnectAttempt), MAX_RECONNECT_DELAY);
  reconnectAttempt++;
  
  console.log(`Reconnecting in ${delay}ms (attempt ${reconnectAttempt})`);
  
  clearTimeout(reconnectTimeout);
  reconnectTimeout = setTimeout(() => {
    connectSSE(userId, onMessage, onError).catch((error) => {
      console.error('Reconnection failed:', error);
    });
  }, delay);
};

export const disconnectSSE = () => {
  clearTimeout(reconnectTimeout);
  if (eventSource) {
    eventSource.close();
    eventSource = null;
    console.log('SSE disconnected');
  }
};

export const getActiveConnectionStatus = () => {
  return eventSource !== null && eventSource.readyState === EventSource.OPEN;
};
