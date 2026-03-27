const fs = require('fs');
const path = require('path');

const replacements = [
  { file: "profile-service/src/app.js", from: "require('../shared/utils/logger')", to: "require('../../../shared/utils/logger')" },
  { file: "profile-service/src/routes/profileRoutes.js", from: "require('../../shared/middleware/authMiddleware')", to: "require('../../../../shared/middleware/authMiddleware')" },
  { file: "notification-service/src/routes/notificationRoutes.js", from: "require('../../shared/middleware/authMiddleware')", to: "require('../../../../shared/middleware/authMiddleware')" },
  { file: "profile-service/src/models/Profile.js", from: "require('../../shared/models/Profile')", to: "require('../../../../shared/models/Profile')" },
  { file: "matching-service/src/app.js", from: "require('../shared/utils/logger')", to: "require('../../../shared/utils/logger')" },
  { file: "notification-service/src/models/Notification.js", from: "require('../../../shared/models/Notification')", to: "require('../../../../shared/models/Notification')" },
  { file: "notification-service/src/routes/watchlistRoutes.js", from: "require('../../shared/middleware/authMiddleware')", to: "require('../../../../shared/middleware/authMiddleware')" },
  { file: "matching-service/src/routes/matchingRoutes.js", from: "require('../../shared/middleware/authMiddleware')", to: "require('../../../../shared/middleware/authMiddleware')" },
  { file: "profile-service/src/controllers/profileController.js", from: "require('../../shared/utils/logger')", to: "require('../../../../shared/utils/logger')" },
  { file: "notification-service/src/app.js", from: "require('../shared/utils/logger')", to: "require('../../../shared/utils/logger')" },
  { file: "notification-service/src/models/Subscription.js", from: "require('../../../shared/models/Subscription')", to: "require('../../../../shared/models/Subscription')" },
  { file: "matching-service/src/controllers/matchingController.js", from: "require('../../shared/models/Profile')", to: "require('../../../../shared/models/Profile')" },
  { file: "notification-service/src/jobs/dailyScan.js", from: "require('../../shared/utils/logger')", to: "require('../../../../shared/utils/logger')" },
  { file: "integration-service/src/app.js", from: "require('../../shared/utils/logger')", to: "require('../../../shared/utils/logger')" },
  { file: "integration-service/src/cache/redisCache.js", from: "require('../../../shared/utils/logger')", to: "require('../../../../shared/utils/logger')" },
  { file: "integration-service/src/controllers/integrationController.js", from: "require('../../shared/models/TrialsCache')", to: "require('../../../../shared/models/TrialsCache')" },
  { file: "auth-service/src/app.js", from: "require('../shared/utils/logger')", to: "require('../../../shared/utils/logger')" },
  { file: "auth-service/src/models/User.js", from: "require('../../shared/models/User')", to: "require('../../../../shared/models/User')" },
  { file: "auth-service/src/utils/redisClient.js", from: "require('../../shared/utils/logger')", to: "require('../../../../shared/utils/logger')" },
  { file: "auth-service/src/routes/authRoutes.js", from: "require('../../shared/middleware/authMiddleware')", to: "require('../../../../shared/middleware/authMiddleware')" }
];

const basePath = 'd:/Maynooth/HopeFinder/services';

replacements.forEach(({ file, from, to }) => {
  const fullPath = path.join(basePath, file);
  if (fs.existsSync(fullPath)) {
    let content = fs.readFileSync(fullPath, 'utf8');
    if (content.includes(from)) {
      content = content.replace(from, to);
      fs.writeFileSync(fullPath, content);
      console.log(`Updated ${file}`);
    } else {
      console.log(`Could not find string in ${file}`);
    }
  } else {
    console.log(`File not found: ${file}`);
  }
});
