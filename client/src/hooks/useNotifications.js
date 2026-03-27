import { useState, useEffect, useCallback } from 'react';
import * as notificationApi from '../services/notificationApi';

export function useNotifications(options = {}) {
  const { enabled = true } = options;
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = useCallback(async (unreadOnly = true) => {
    if (!enabled) return [];
    try {
      const list = await notificationApi.getNotifications(unreadOnly);
      setNotifications(list);
      if (unreadOnly) setUnreadCount(list.length);
      return list;
    } catch (err) {
      setNotifications([]);
      setUnreadCount(0);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [enabled]);

  useEffect(() => {
    if (!enabled) {
      setLoading(false);
      return;
    }
    fetchNotifications();
  }, [enabled, fetchNotifications]);

  const markRead = async (id) => {
    await notificationApi.markNotificationRead(id);
    setNotifications((prev) =>
      prev.map((n) => (n._id === id ? { ...n, read: true } : n))
    );
    setUnreadCount((c) => Math.max(0, c - 1));
  };

  const markAllRead = async () => {
    await notificationApi.markAllNotificationsRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    setUnreadCount(0);
  };

  return {
    notifications,
    unreadCount,
    loading,
    refetch: fetchNotifications,
    markRead,
    markAllRead,
  };
}
