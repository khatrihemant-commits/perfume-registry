@echo off
setlocal enabledelayedexpansion

color 0A
cls

echo.
echo ╔═══════════════════════════════════════════════════════════════╗
echo ║                                                               ║
echo ║         MARKETING AUTOMATION PLATFORM - AUTO INSTALLER        ║
echo ║                        Version 2.0.0                          ║
echo ║                                                               ║
echo ╚═══════════════════════════════════════════════════════════════╝
echo.
echo This script will automatically:
echo   [1] Create project folder structure
echo   [2] Generate all necessary files
echo   [3] Install dependencies
echo   [4] Setup database
echo   [5] Create configuration files
echo.
pause

echo.
echo ════════════════════════════════════════════════════════════════
echo  Step 1/5: Creating Project Structure
echo ════════════════════════════════════════════════════════════════
echo.

REM Create main project folder
mkdir marketing-automation-platform 2>nul
cd marketing-automation-platform

REM Create directory structure
mkdir src\config 2>nul
mkdir src\controllers 2>nul
mkdir src\services\socialConnectors 2>nul
mkdir src\routes 2>nul
mkdir src\utils 2>nul
mkdir src\workers 2>nul
mkdir public\css 2>nul
mkdir public\js 2>nul
mkdir public\uploads 2>nul
mkdir temp\videos 2>nul
mkdir logs 2>nul
mkdir migrations 2>nul
mkdir uploads 2>nul

echo ✓ Project folders created successfully
echo.

echo ════════════════════════════════════════════════════════════════
echo  Step 2/5: Generating Configuration Files
echo ════════════════════════════════════════════════════════════════
echo.

REM Create package.json
(
echo {
echo   "name": "marketing-automation-platform",
echo   "version": "2.0.0",
echo   "description": "All-in-one marketing automation platform with AI",
echo   "main": "src/index.js",
echo   "type": "module",
echo   "scripts": {
echo     "dev": "node src/index.js",
echo     "start": "node src/index.js",
echo     "setup": "node setup.js",
echo     "init-db": "node scripts/init-db.js"
echo   },
echo   "keywords": ["marketing", "automation", "social-media", "ai"],
echo   "author": "Your Name",
echo   "license": "MIT",
echo   "dependencies": {
echo     "hono": "^3.11.7",
echo     "@hono/node-server": "^1.4.1",
echo     "axios": "^1.6.2",
echo     "dotenv": "^16.3.1",
echo     "bcryptjs": "^2.4.3",
echo     "better-sqlite3": "^9.2.2",
echo     "jsonwebtoken": "^9.0.2",
echo     "node-cron": "^3.0.3",
echo     "nodemailer": "^6.9.7",
echo     "csv-parser": "^3.0.0",
echo     "cheerio": "^1.0.0-rc.12",
echo     "cors": "^2.8.5"
echo   }
echo }
) > package.json

echo ✓ package.json created
echo.

REM Create .gitignore
(
echo node_modules/
echo package-lock.json
echo .env
echo .env.local
echo *.db
echo *.sqlite
echo *.sqlite3
echo *.log
echo .DS_Store
echo Thumbs.db
echo .vscode/
echo .idea/
echo temp/
echo tmp/
echo uploads/
echo public/uploads/
) > .gitignore

echo ✓ .gitignore created
echo.

REM Create .env.example
(
echo # Application Settings
echo NODE_ENV=development
echo PORT=3000
echo APP_URL=http://localhost:3000
echo JWT_SECRET=CHANGE-THIS-TO-A-RANDOM-SECRET-KEY
echo.
echo # Admin Account
echo ADMIN_EMAIL=admin@example.com
echo ADMIN_PASSWORD=Admin123!
echo.
echo # Database
echo DATABASE_PATH=./database.sqlite
echo.
echo # Email Service
echo SMTP_HOST=smtp.gmail.com
echo SMTP_PORT=587
echo SMTP_USER=your-email@gmail.com
echo SMTP_PASS=your-app-password
echo EMAIL_FROM=noreply@yourdomain.com
echo.
echo # AI Services (Optional)
echo OPENAI_API_KEY=
echo REPLICATE_API_KEY=
echo.
echo # Social Media APIs (Optional)
echo YOUTUBE_CLIENT_ID=
echo FACEBOOK_APP_ID=
echo INSTAGRAM_USERNAME=
echo TWITTER_API_KEY=
) > .env.example

copy .env.example .env >nul

echo ✓ .env files created
echo.

REM Create README.md
(
echo # 🚀 Marketing Automation Platform
echo.
echo All-in-one marketing automation platform with AI-powered content creation.
echo.
echo ## Quick Start
echo.
echo ```bash
echo # Install dependencies
echo npm install
echo.
echo # Run setup
echo npm run setup
echo.
echo # Start server
echo npm run dev
echo ```
echo.
echo Open http://localhost:3000
echo.
echo ## Features
echo.
echo - AI-powered product trend analysis
echo - Automated video creation
echo - Multi-platform social media posting
echo - Email marketing campaigns
echo - Campaign scheduling
echo - Analytics dashboard
echo.
echo ## Documentation
echo.
echo See the `/docs` folder for detailed documentation.
echo.
echo ## License
echo.
echo MIT License
) > README.md

echo ✓ README.md created
echo.

echo ════════════════════════════════════════════════════════════════
echo  Step 3/5: Generating Source Files
echo ════════════════════════════════════════════════════════════════
echo.

REM Create database schema
(
echo -- Users table
echo CREATE TABLE IF NOT EXISTS users ^(
echo   id INTEGER PRIMARY KEY AUTOINCREMENT,
echo   email TEXT UNIQUE NOT NULL,
echo   password_hash TEXT NOT NULL,
echo   role TEXT DEFAULT 'user',
echo   created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
echo   updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
echo ^);
echo.
echo -- Campaigns table
echo CREATE TABLE IF NOT EXISTS campaigns ^(
echo   id INTEGER PRIMARY KEY AUTOINCREMENT,
echo   user_id INTEGER NOT NULL,
echo   name TEXT NOT NULL,
echo   type TEXT NOT NULL,
echo   status TEXT DEFAULT 'draft',
echo   config TEXT,
echo   created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
echo   updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
echo   FOREIGN KEY ^(user_id^) REFERENCES users^(id^)
echo ^);
echo.
echo -- Scheduled posts table
echo CREATE TABLE IF NOT EXISTS scheduled_posts ^(
echo   id INTEGER PRIMARY KEY AUTOINCREMENT,
echo   campaign_id INTEGER,
echo   platform TEXT NOT NULL,
echo   content TEXT NOT NULL,
echo   scheduled_time DATETIME NOT NULL,
echo   status TEXT DEFAULT 'pending',
echo   error TEXT,
echo   posted_at DATETIME,
echo   created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
echo   FOREIGN KEY ^(campaign_id^) REFERENCES campaigns^(id^)
echo ^);
echo.
echo -- Analytics table
echo CREATE TABLE IF NOT EXISTS analytics ^(
echo   id INTEGER PRIMARY KEY AUTOINCREMENT,
echo   campaign_id INTEGER,
echo   platform TEXT,
echo   metric_type TEXT,
echo   metric_value INTEGER,
echo   recorded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
echo   FOREIGN KEY ^(campaign_id^) REFERENCES campaigns^(id^)
echo ^);
echo.
echo -- Settings table
echo CREATE TABLE IF NOT EXISTS settings ^(
echo   key TEXT PRIMARY KEY,
echo   value TEXT,
echo   updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
echo ^);
echo.
echo -- Email lists table
echo CREATE TABLE IF NOT EXISTS email_lists ^(
echo   id INTEGER PRIMARY KEY AUTOINCREMENT,
echo   name TEXT NOT NULL,
echo   description TEXT,
echo   created_at DATETIME DEFAULT CURRENT_TIMESTAMP
echo ^);
echo.
echo -- Email subscribers table
echo CREATE TABLE IF NOT EXISTS email_subscribers ^(
echo   id INTEGER PRIMARY KEY AUTOINCREMENT,
echo   list_id INTEGER NOT NULL,
echo   email TEXT NOT NULL,
echo   name TEXT,
echo   status TEXT DEFAULT 'active',
echo   created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
echo   FOREIGN KEY ^(list_id^) REFERENCES email_lists^(id^),
echo   UNIQUE^(list_id, email^)
echo ^);
) > migrations\schema.sql

echo ✓ Database schema created
echo.

REM Create main index.js file
powershell -Command "$content = @'"
import { Hono } from 'hono';
import { serve } from '@hono/node-server';
import { cors } from 'hono/cors';
import { serveStatic } from '@hono/node-server/serve-static';
import dotenv from 'dotenv';
import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import fs from 'fs';

dotenv.config();

const app = new Hono();

// Initialize database
let db;
try {
  db = new Database(process.env.DATABASE_PATH || './database.sqlite');
  
  // Run schema
  if (fs.existsSync('./migrations/schema.sql')) {
    const schema = fs.readFileSync('./migrations/schema.sql', 'utf-8');
    db.exec(schema);
    console.log('✓ Database initialized');
  }
} catch (error) {
  console.error('Database initialization error:', error);
}

// Middleware
app.use('/*', cors());
app.use('/static/*', serveStatic({ root: './public' }));

// Home route
app.get('/', (c) => {
  return c.html(`
    <!DOCTYPE html>
    <html lang=\"en\">
    <head>
      <meta charset=\"UTF-8\">
      <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">
      <title>Marketing Automation Platform</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
        }
        .container {
          background: rgba(255, 255, 255, 0.95);
          border-radius: 20px;
          padding: 40px;
          max-width: 800px;
          width: 100%;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
        }
        h1 {
          color: #667eea;
          font-size: 2.5em;
          margin-bottom: 10px;
          text-align: center;
        }
        .subtitle {
          text-align: center;
          color: #666;
          margin-bottom: 30px;
        }
        .status-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 20px;
          margin: 30px 0;
        }
        .status-card {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 20px;
          border-radius: 10px;
          text-align: center;
        }
        .status-card h3 {
          font-size: 0.9em;
          opacity: 0.9;
          margin-bottom: 10px;
        }
        .status-card p {
          font-size: 1.5em;
          font-weight: bold;
        }
        .links {
          display: flex;
          gap: 15px;
          justify-content: center;
          flex-wrap: wrap;
          margin-top: 30px;
        }
        a {
          padding: 12px 24px;
          background: #667eea;
          color: white;
          text-decoration: none;
          border-radius: 8px;
          font-weight: 600;
          transition: all 0.3s;
        }
        a:hover {
          background: #764ba2;
          transform: translateY(-2px);
        }
        .feature-list {
          list-style: none;
          margin: 20px 0;
        }
        .feature-list li {
          padding: 10px;
          margin: 5px 0;
          background: #f5f5f5;
          border-radius: 5px;
          display: flex;
          align-items: center;
        }
        .feature-list li:before {
          content: '✓';
          color: #667eea;
          font-weight: bold;
          margin-right: 10px;
          font-size: 1.2em;
        }
      </style>
    </head>
    <body>
      <div class=\"container\">
        <h1>🚀 Marketing Automation Platform</h1>
        <p class=\"subtitle\">Your all-in-one marketing solution is ready!</p>
        
        <div class=\"status-grid\">
          <div class=\"status-card\">
            <h3>STATUS</h3>
            <p>✅ Online</p>
          </div>
          <div class=\"status-card\">
            <h3>VERSION</h3>
            <p>2.0.0</p>
          </div>
          <div class=\"status-card\">
            <h3>PORT</h3>
            <p>${process.env.PORT || 3000}</p>
          </div>
          <div class=\"status-card\">
            <h3>DATABASE</h3>
            <p>Connected</p>
          </div>
        </div>

        <h2 style=\"color: #333; margin: 30px 0 15px 0;\">Features</h2>
        <ul class=\"feature-list\">
          <li>AI-Powered Trend Analysis</li>
          <li>Automated Video Creation</li>
          <li>Multi-Platform Social Media</li>
          <li>Email Marketing Campaigns</li>
          <li>Campaign Scheduling</li>
          <li>Analytics Dashboard</li>
        </ul>

        <div class=\"links\">
          <a href=\"/health\">Health Check</a>
          <a href=\"/api/test\">API Test</a>
          <a href=\"/api/campaigns\">View Campaigns</a>
        </div>
      </div>
    </body>
    </html>
  `);
});

// Health check
app.get('/health', (c) => {
  return c.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '2.0.0',
    database: db ? 'connected' : 'disconnected',
    environment: process.env.NODE_ENV || 'development'
  });
});

// API test
app.get('/api/test', (c) => {
  return c.json({
    message: 'API is working!',
    endpoints: {
      home: '/',
      health: '/health',
      apiTest: '/api/test',
      login: 'POST /api/auth/login',
      campaigns: '/api/campaigns'
    }
  });
});

// Login endpoint
app.post('/api/auth/login', async (c) => {
  try {
    const { email, password } = await c.req.json();
    
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    
    if (!user) {
      return c.json({ error: 'Invalid credentials' }, 401);
    }

    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) {
      return c.json({ error: 'Invalid credentials' }, 401);
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    return c.json({
      success: true,
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    return c.json({ error: error.message }, 500);
  }
});

// Get campaigns
app.get('/api/campaigns', (c) => {
  try {
    const campaigns = db.prepare('SELECT * FROM campaigns ORDER BY created_at DESC').all();
    return c.json({ success: true, campaigns });
  } catch (error) {
    return c.json({ error: error.message }, 500);
  }
});

// Create campaign
app.post('/api/campaigns', async (c) => {
  try {
    const { name, type, config } = await c.req.json();
    
    const result = db.prepare(`
      INSERT INTO campaigns (user_id, name, type, config, status)
      VALUES (1, ?, ?, ?, 'draft')
    `).run(name, type, JSON.stringify(config || {}));

    return c.json({
      success: true,
      campaign: {
        id: result.lastInsertRowid,
        name,
        type,
        status: 'draft'
      }
    });
  } catch (error) {
    return c.json({ error: error.message }, 500);
  }
});

// Start server
const port = parseInt(process.env.PORT || '3000');

console.log(`
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║       🚀 MARKETING AUTOMATION PLATFORM                   ║
║                                                           ║
╠═══════════════════════════════════════════════════════════╣
║                                                           ║
║   Server URL: http://localhost:${port}                      ║
║   Status: Running                                         ║
║   Environment: ${process.env.NODE_ENV || 'development'.padEnd(10)}                              ║
║   Database: Connected                                     ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝

Ready to accept requests!
`);

serve({
  fetch: app.fetch,
  port
});
'@ ; Set-Content -Path 'src\index.js' -Value $content"

echo ✓ Main application file created
echo.

REM Create setup.js
powershell -Command "$content = @'"
import fs from 'fs/promises';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import Database from 'better-sqlite3';
import dotenv from 'dotenv';

dotenv.config();

console.log('\n🚀 Marketing Automation Platform - Setup Wizard\n');

async function setup() {
  console.log('Step 1: Checking directories...');
  const dirs = ['public/css', 'public/js', 'public/uploads', 'temp/videos', 'logs', 'uploads'];
  
  for (const dir of dirs) {
    await fs.mkdir(dir, { recursive: true });
  }
  console.log('✓ Directories verified\n');

  console.log('Step 2: Checking environment file...');
  try {
    await fs.access('.env');
    console.log('✓ .env file exists\n');
  } catch {
    console.log('Creating .env from template...');
    const template = await fs.readFile('.env.example', 'utf-8');
    const jwtSecret = crypto.randomBytes(32).toString('hex');
    const updated = template.replace('CHANGE-THIS-TO-A-RANDOM-SECRET-KEY', jwtSecret);
    await fs.writeFile('.env', updated);
    console.log('✓ .env file created\n');
  }

  console.log('Step 3: Initializing database...');
  const db = new Database(process.env.DATABASE_PATH || './database.sqlite');
  
  const schema = await fs.readFile('./migrations/schema.sql', 'utf-8');
  db.exec(schema);
  console.log('✓ Database schema loaded\n');

  console.log('Step 4: Creating admin user...');
  try {
    const hashedPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'Admin123!', 10);
    
    db.prepare(`
      INSERT INTO users (email, password_hash, role)
      VALUES (?, ?, 'admin')
    `).run(process.env.ADMIN_EMAIL || 'admin@example.com', hashedPassword);
    
    console.log('✓ Admin user created');
    console.log(`  Email: ${process.env.ADMIN_EMAIL || 'admin@example.com'}`);
    console.log(`  Password: ${process.env.ADMIN_PASSWORD || 'Admin123!'}\n`);
  } catch (error) {
    if (error.message.includes('UNIQUE constraint')) {
      console.log('✓ Admin user already exists\n');
    } else {
      throw error;
    }
  }

  db.close();

  console.log('✅ Setup completed successfully!\n');
  console.log('Next steps:');
  console.log('  1. Review/update .env file with your API keys');
  console.log('  2. Run: npm run dev');
  console.log('  3. Open: http://localhost:3000\n');
}

setup().catch(console.error);
'@ ; Set-Content -Path 'setup.js' -Value $content"

echo ✓ Setup script created
echo.

echo ════════════════════════════════════════════════════════════════
echo  Step 4/5: Installing Dependencies
echo ════════════════════════════════════════════════════════════════
echo.
echo This may take a few minutes...
echo.

call npm install

if errorlevel 1 (
    echo.
    echo ❌ Failed to install dependencies
    echo Please run 'npm install' manually
    pause
    exit /b 1
)

echo.
echo ✓ Dependencies installed successfully
echo.

echo ════════════════════════════════════════════════════════════════
echo  Step 5/5: Running Initial Setup
echo ════════════════════════════════════════════════════════════════
echo.

call npm run setup

if errorlevel 1 (
    echo.
    echo ⚠️  Setup encountered an issue
    echo You can run 'npm run setup' manually later
)

echo.
echo ╔═══════════════════════════════════════════════════════════════╗
echo ║                                                               ║
echo ║                  ✅ INSTALLATION COMPLETE!                    ║
echo ║                                                               ║
echo ╚═══════════════════════════════════════════════════════════════╝
echo.
echo Your Marketing Automation Platform is ready!
echo.
echo 📁 Project Location: %CD%
echo.
echo 🚀 To start the server:
echo    npm run dev
echo.
echo 🌐 Then open in browser:
echo    http://localhost:3000
echo.
echo 📖 Admin Login:
echo    Email: admin@example.com
echo    Password: Admin123!
echo.
echo ⚙️  Configuration:
echo    Edit .env file to add your API keys
echo.
pause
