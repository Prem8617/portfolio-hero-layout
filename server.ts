import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

// Get __dirname dynamically to support ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Set up upload directories
  const uploadDir = path.join(process.cwd(), 'public', 'uploads');
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  const assetsMapPath = path.join(uploadDir, 'assets_map.json');
  if (!fs.existsSync(assetsMapPath) || fs.statSync(assetsMapPath).size === 0) {
    fs.writeFileSync(assetsMapPath, JSON.stringify({}));
  }

  const statesMapPath = path.join(uploadDir, 'states_map.json');
  if (!fs.existsSync(statesMapPath) || fs.statSync(statesMapPath).size === 0) {
    fs.writeFileSync(statesMapPath, JSON.stringify({}));
  }

  // Safe JSON read and auto-repair function
  const readJSONSafe = (filePath: string, defaultValue: any = {}): any => {
    try {
      if (fs.existsSync(filePath)) {
        const raw = fs.readFileSync(filePath, 'utf-8').trim();
        if (!raw) {
          fs.writeFileSync(filePath, JSON.stringify(defaultValue, null, 2));
          return defaultValue;
        }
        return JSON.parse(raw);
      }
    } catch (err) {
      console.warn(`Failed parsing file ${filePath}, repairing with default state.`, err);
      try {
        fs.writeFileSync(filePath, JSON.stringify(defaultValue, null, 2));
      } catch (_) {}
    }
    return defaultValue;
  };

  // Large upload limits
  app.use(express.json({ limit: '100mb' }));
  app.use(express.urlencoded({ limit: '100mb', extended: true }));

  // Serve uploads folder statically
  app.use('/uploads', express.static(uploadDir));

  // API endpoints
  app.get('/api/assets', (req, res) => {
    try {
      const data = readJSONSafe(assetsMapPath, {});
      res.json(data);
    } catch (err) {
      console.error('Failed to read assets map:', err);
      res.json({});
    }
  });

  app.get('/api/states', (req, res) => {
    try {
      const data = readJSONSafe(statesMapPath, {});
      res.json(data);
    } catch (err) {
      res.json({});
    }
  });

  app.post('/api/save-state', (req, res) => {
    try {
      const { key, value } = req.body;
      if (!key) return res.status(400).json({ error: 'Missing key' });

      const statesMap = readJSONSafe(statesMapPath, {});
      statesMap[key] = value;
      fs.writeFileSync(statesMapPath, JSON.stringify(statesMap, null, 2));
      res.json({ success: true });
    } catch (err) {
      console.error('Failed to write state:', err);
      res.status(500).json({ error: 'Failed to write state' });
    }
  });

  app.post('/api/upload', (req, res) => {
    try {
      const { key, name, dataUrl } = req.body;
      if (!key || !name || !dataUrl) {
        return res.status(400).json({ error: 'Missing key, name, or dataUrl' });
      }

      // Extract the base64 content
      const matches = dataUrl.match(/^data:(.+);base64,(.+)$/);
      if (!matches) {
        return res.status(400).json({ error: 'Invalid dataUrl format' });
      }

      const ext = path.extname(name) || '.bin';
      // Sanitize key name
      const safeKey = key.replace(/[^a-zA-Z0-9_\-]/g, '_');
      const filename = `${safeKey}_${Date.now()}${ext}`;
      const destPath = path.join(uploadDir, filename);

      const buffer = Buffer.from(matches[2], 'base64');
      fs.writeFileSync(destPath, buffer);

      // Update assets map
      const assetsMap = readJSONSafe(assetsMapPath, {});
      const publicUrl = `/uploads/${filename}`;
      assetsMap[key] = publicUrl;
      fs.writeFileSync(assetsMapPath, JSON.stringify(assetsMap, null, 2));

      console.log(`Saved physical asset for key [${key}]: ${publicUrl}`);
      res.json({ success: true, url: publicUrl });
    } catch (err) {
      console.error('Failed to handle upload:', err);
      res.status(500).json({ error: 'Internal upload failure' });
    }
  });

  // Vite development middleware
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
