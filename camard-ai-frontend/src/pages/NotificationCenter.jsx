import React, { useState, useMemo } from 'react';
import { Trash2, Check } from 'lucide-react';
import { useNotifications } from '../context/NotificationContext';
import '../styles/NotificationCenter.css';

const NotificationCenter = () => {
  const { notifications, markRead, markAllRead, deleteNotif, loading } = useNotifications();
  const [filter, setFilter] = useState('all'); // all, unread, read
  const [page, setPage] = useState(1);
  const itemsPerPage = 10;

  // Filter notifications
  const filteredNotifications = useMemo(() => {
    return notifications.filter((n) => {
      if (filter === 'unread') return n.status === 'UNREAD';
      if (filter === 'read') return n.status === 'READ';
      return true;
    });
  }, [notifications, filter]);

  // Paginate
  const paginatedNotifications = useMemo(() => {
    const startIndex = (page - 1) * itemsPerPage;
    return filteredNotifications.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredNotifications, page]);

  const totalPages = Math.ceil(filteredNotifications.length / itemsPerPage);

  const getSeverityColor = (severity) => {
    switch (severity?.toUpperCase()) {
      case 'CRITICAL':
        return '#dc2626';
      case 'HIGH':
        return '#f97316';
      case 'MEDIUM':
        return '#eab308';
      case 'LOW':
        return '#22c55e';
      default:
        return '#666';
    }
  };

  const getTypeIcon = (type) => {
    const typeMap = {
      ALERT: '🚨',
      INFO: 'ℹ️',
      EMAIL: '📧',
      SMS: '📱',
      PUSH: '🔔',
    };
    return typeMap[type] || '📬';
  };

  if (loading) {
    return (
      <div className="notification-center-container">
        <div className="loading">Loading notifications...</div>
      </div>
    );
  }

  return (
    <div className="notification-center-container">
      <div className="notification-header">
        <h1>Notifications</h1>
        <div className="header-actions">
          <span className="total-count">
            Total: {filteredNotifications.length}
          </span>
          {filteredNotifications.some((n) => n.status === 'UNREAD') && (
            <button className="mark-all-read-btn" onClick={() => markAllRead()}>
              Mark All as Read
            </button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="filter-section">
        <div className="filter-buttons">
          <button
            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => {
              setFilter('all');
              setPage(1);
            }}
          >
            All Notifications
          </button>
          <button
            className={`filter-btn ${filter === 'unread' ? 'active' : ''}`}
            onClick={() => {
              setFilter('unread');
              setPage(1);
            }}
          >
            Unread
          </button>
          <button
            className={`filter-btn ${filter === 'read' ? 'active' : ''}`}
            onClick={() => {
              setFilter('read');
              setPage(1);
            }}
          >
            Read
          </button>
        </div>
      </div>

      {/* Notifications List */}
      {paginatedNotifications.length > 0 ? (
        <div className="notifications-list">
          {paginatedNotifications.map((notification) => (
            <div
              key={notification.id}
              className={`notification-row ${notification.status === 'UNREAD' ? 'unread' : ''}`}
            >
              <div className="notification-main">
                <div className="notification-icon">
                  {getTypeIcon(notification.type)}
                </div>
                <div className="notification-content">
                  <div className="notification-title-row">
                    <h3 className="notification-title">{notification.title}</h3>
                    <span
                      className="severity-label"
                      style={{ backgroundColor: getSeverityColor(notification.severity) }}
                    >
                      {notification.severity}
                    </span>
                  </div>
                  <p className="notification-message">{notification.message}</p>
                  <span className="notification-date">
                    {new Date(notification.createdAt).toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="notification-actions">
                {notification.status === 'UNREAD' && (
                  <button
                    className="action-btn mark-read-btn"
                    onClick={() => markRead(notification.id)}
                    title="Mark as read"
                  >
                    <Check size={18} />
                  </button>
                )}
                <button
                  className="action-btn delete-btn"
                  onClick={() => deleteNotif(notification.id)}
                  title="Delete notification"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <p>No notifications found</p>
          <span className="empty-state-hint">
            {filter === 'all'
              ? 'You have no notifications'
              : `You have no ${filter} notifications`}
          </span>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="pagination">
          <button
            className="pagination-btn"
            onClick={() => setPage(Math.max(1, page - 1))}
            disabled={page === 1}
          >
            Previous
          </button>
          <span className="page-info">
            Page {page} of {totalPages}
          </span>
          <button
            className="pagination-btn"
            onClick={() => setPage(Math.min(totalPages, page + 1))}
            disabled={page === totalPages}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default NotificationCenter;
