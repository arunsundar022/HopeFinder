const fs = require('fs');
const path = require('path');

const servicesDir = 'd:/Maynooth/HopeFinder/services';
const services = fs.readdirSync(servicesDir);

services.forEach(service => {
  const pkgPath = path.join(servicesDir, service, 'package.json');
  if (fs.existsSync(pkgPath)) {
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
    let modified = false;

    if (!pkg.dependencies) pkg.dependencies = {};

    if (!pkg.dependencies['jsonwebtoken']) {
      pkg.dependencies['jsonwebtoken'] = '^9.0.2';
      modified = true;
    }
    if (!pkg.dependencies['mongoose']) {
      pkg.dependencies['mongoose'] = '^8.4.0';
      modified = true;
    }
    if (!pkg.dependencies['winston']) {
      pkg.dependencies['winston'] = '^3.13.0';
      modified = true;
    }

    if (modified) {
      fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n');
      console.log(`Updated dependencies in ${service}`);
    }
  }
});
