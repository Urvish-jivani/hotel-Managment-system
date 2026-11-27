const git = require('/Users/pinkeshunadkat/.gemini/antigravity/brain/1e5ddf15-dde0-4f20-a09c-d069466f3bc3/scratch/node_modules/isomorphic-git');
const http = require('/Users/pinkeshunadkat/.gemini/antigravity/brain/1e5ddf15-dde0-4f20-a09c-d069466f3bc3/scratch/node_modules/isomorphic-git/http/node');
const fs = require('fs');
const path = require('path');

const repoDir = __dirname;
const token = process.argv[2] || process.env.GITHUB_TOKEN;

if (!token) {
  console.log('\n❌ Please provide your GitHub Personal Access Token:');
  console.log('   node push_to_github.js <YOUR_GITHUB_TOKEN>\n');
  console.log('Or set the environment variable:');
  console.log('   GITHUB_TOKEN=<YOUR_TOKEN> node push_to_github.js\n');
  console.log('How to create a GitHub token in 30 seconds:');
  console.log('1. Go to https://github.com/settings/tokens?type=beta (or Settings -> Developer Settings -> Personal access tokens)');
  console.log('2. Click "Generate new token"');
  console.log('3. Set Repository access to "hotel-Managment-system"');
  console.log('4. Under Permissions -> Repository permissions -> select "Contents" (Read and write)');
  console.log('5. Click "Generate token", copy it, and run: node push_to_github.js <YOUR_TOKEN>\n');
  process.exit(1);
}

async function push() {
  console.log('🚀 Pushing project to https://github.com/Urvish-jivani/hotel-Managment-system.git ...');

  try {
    const res = await git.push({
      fs,
      http,
      dir: repoDir,
      remote: 'origin',
      ref: 'main',
      onAuth: () => ({ username: token })
    });

    console.log('\n🎉 SUCCESS! All files pushed to GitHub successfully!');
    console.log('🔗 View your live repository here:');
    console.log('   https://github.com/Urvish-jivani/hotel-Managment-system\n');
  } catch (err) {
    console.error('\n❌ Push failed:', err.message);
    if (err.message && err.message.includes('401')) {
      console.error('Authentication error: Check that your token is valid and has "Contents: Write" permissions.\n');
    }
    process.exit(1);
  }
}

push();
