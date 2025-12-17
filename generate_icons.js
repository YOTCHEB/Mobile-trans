const fs = require('fs');
const path = require('path');

// Create properly sized app icons in different directories according to Android standards
const androidIconSizes = [
  { dir: 'mipmap-mdpi', size: 48 },
  { dir: 'mipmap-hdpi', size: 72 },
  { dir: 'mipmap-xhdpi', size: 96 },
  { dir: 'mipmap-xxhdpi', size: 144 },
  { dir: 'mipmap-xxxhdpi', size: 192 }
];

const androidSplashSizes = [
  { dir: 'drawable-mdpi', size: 320 },
  { dir: 'drawable-hdpi', size: 480 },
  { dir: 'drawable-xhdpi', size: 640 },
  { dir: 'drawable-xxhdpi', size: 960 },
  { dir: 'drawable-xxxhdpi', size: 1280 }
];

console.log('Creating proper Android icon directory structure...');
const androidDir = './android/app/src/main/res';

// Create directories for icons
androidIconSizes.forEach(size => {
  const dirPath = path.join(androidDir, size.dir);
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
    console.log(`Created directory: ${dirPath}`);
  } else {
    console.log(`Directory already exists: ${dirPath}`);
  }
});

// Create directories for splash screens
androidSplashSizes.forEach(size => {
  const dirPath = path.join(androidDir, size.dir);
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
    console.log(`Created directory: ${dirPath}`);
  } else {
    console.log(`Directory already exists: ${dirPath}`);
  }
});

console.log('Directory structure created. You will need to resize your icon/splash images using an image editor.');

// Instructions for user
console.log('\nInstructions:');
console.log('1. Install ImageMagick or use an online image editor');
console.log('2. Resize your icon.png to 1024x1024, 512x512, and other sizes:');
androidIconSizes.forEach(size => {
  console.log(`   - Create ${size.size}x${size.size}px version in android/app/src/main/res/${size.dir}/ic_launcher.png`);
});

console.log('\n3. Resize your splash.png to appropriate dimensions for splash screens:');
androidSplashSizes.forEach(size => {
  console.log(`   - Create ${size.size}x${size.size}px version in android/app/src/main/res/${size.dir}/splash.png`);
});