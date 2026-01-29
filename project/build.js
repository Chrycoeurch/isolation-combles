const fs = require('fs-extra');
const path = require('path');

async function build() {
  try {
    // Clean and create directories
    await fs.emptyDir('./dist');
    await fs.emptyDir('./functions');
    
    // Copy static files to dist
    await fs.copy('./public', './dist/public');
    
    // Copy server file
    await fs.copy('./server.js', './functions/server.js');
    
    // Copy views to functions directory
    await fs.copy('./views', './functions/views');
    
    // Copy static files to functions directory
    await fs.copy('./public', './functions/public');
    
    // Create package.json for functions
    const pkg = require('./package.json');
    const functionsPkg = {
      name: pkg.name,
      version: pkg.version,
      dependencies: pkg.dependencies
    };
    await fs.writeJson('./functions/package.json', functionsPkg, { spaces: 2 });

    // Create _redirects file
    await fs.writeFile('./dist/_redirects', '/* /.netlify/functions/server 200');

    console.log('Build completed successfully!');
  } catch (err) {
    console.error('Build failed:', err);
    process.exit(1);
  }
}

build();