router.get('/api/watchlist', verifyJWT, ctrl.getAll);
router.post('/api/watchlist', verifyJWT, validateRequest(subSchema), ctrl.subscribe);
router.delete('/api/watchlist/:id', verifyJWT, ctrl.unsubscribe);
router.get('/internal/subscriptions/active', requireServiceKey, ctrl.getActiveInternal);