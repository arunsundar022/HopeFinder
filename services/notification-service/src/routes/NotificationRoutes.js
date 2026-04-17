router.get('/api/notifications', verifyJWT, ctrl.getUnread);
router.put('/api/notifications/:id/read', verifyJWT, ctrl.markRead);
router.put('/api/notifications/read-all', verifyJWT, ctrl.markAllRead);

// Internal — scan-service pushes notifications here
router.post('/internal/notifications', requireServiceKey, ctrl.createInternal)