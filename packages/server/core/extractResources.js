import resources from './resources.cjs'; 
import { existsSync, mkdirSync, writeFileSync } from 'fs';
import path from 'path';
import { startApp } from './index.js';

// Точка входа в приложение

// Функция распаковки ресурсов
async function extractResources() {
  if (!process.pkg) return;

  const rootDir = path.dirname(process.execPath);
  const destCore = path.join(rootDir, 'core');

  if (existsSync(destCore)) {
    return;
  }

  console.log('Распаковываем ресурсы...');
  for (const [relativePath, base64Content] of Object.entries(resources)) {
    const fullPath = path.join(destCore, relativePath);
    const dir = path.dirname(fullPath);
    mkdirSync(dir, { recursive: true });
    const content = Buffer.from(base64Content, 'base64');
    writeFileSync(fullPath, content);
  }
  console.log('✅ Ресурсы распакованы.');
}

extractResources().finally(() => startApp()); 