const cp = require('child_process');
const path = require('path');

const services = [
  'backend/gateway',
  'backend/services/auth',
  'backend/services/billing',
  'backend/services/interview',
  'backend/services/resume',
  'backend/services/roadmap',
];

// Start all backend services
services.forEach(s => {
  console.log(`Starting ${s}...`);
  cp.spawn('npm', ['start'], { cwd: path.join(__dirname, s), stdio: 'inherit', shell: true });
});

// Start frontend
console.log('Starting frontend...');
cp.spawn('npm', ['run', 'dev'], { cwd: path.join(__dirname, 'frontend'), stdio: 'inherit', shell: true });
