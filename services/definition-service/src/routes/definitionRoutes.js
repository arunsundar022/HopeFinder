// Public API routes
router.get('/api/definitions/synonym/:orphacode', verifyJWT, ctrl.getSynonyms);
router.get('/api/definitions/definition/:orphacode', verifyJWT, ctrl.getDefinition);

// Internal route — called by profile-service and trial-service
router.get('/internal/definition/:orphacode', requireServiceKey, ctrl.getDefinitionInternal);