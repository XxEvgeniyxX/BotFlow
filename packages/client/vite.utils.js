import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs/promises';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function createSmartManualChunks(targetSize = 150 * 1024) {
  const packageGroups = new Map();
  let isGrouped = false;
  
  return async function manualChunks(id) {
    if (!id.includes('node_modules')) {
      return null;
    }

    const segments = id.split('/node_modules/');
    if (segments.length <= 1) {
      return null;
    }

    const pathInNodeModules = segments[1];
    const parts = pathInNodeModules.split('/');
    const packageName = parts[0].startsWith('@') 
      ? `${parts[0]}/${parts[1]}` 
      : parts[0];

    const rootPackageName = packageName.split('/').slice(0, 2).join('/');
    
    if (!isGrouped) {
      await groupPackagesBySize();
      isGrouped = true;
    }

    const groupName = packageGroups.get(rootPackageName);
    if (groupName) {
      return `vendor.${groupName}`;
    }

    const safeName = rootPackageName.replace('@', '').replace('/', '.');
    return `vendor.${safeName}`;
  };

  async function groupPackagesBySize() {
    try {
      const nodeModulesPath = path.resolve(__dirname, 'node_modules');
      const packages = await getPackagesList(nodeModulesPath);
      
      const packagesWithSize = await Promise.all(
        packages.map(async (pkg) => {
          const size = await getPackageSizeFromPackageJson(nodeModulesPath, pkg);
          return { name: pkg, size };
        })
      );
      
      packagesWithSize.sort((a, b) => b.size - a.size);

      let currentGroup = [];
      let currentGroupSize = 0;
      let groupIndex = 0;

      for (const pkg of packagesWithSize) {
        if (pkg.size < 10 * 1024) {
          packageGroups.set(pkg.name, 'tiny');
          continue;
        }

        if (pkg.size > targetSize * 2) {
          packageGroups.set(pkg.name, `large_${pkg.name.replace('@', '').replace('/', '.')}`);
          continue;
        }

        if (currentGroupSize + pkg.size <= targetSize) {
          currentGroup.push(pkg.name);
          currentGroupSize += pkg.size;
        } else {
          if (currentGroup.length > 0) {
            const groupName = `group_${groupIndex}`;
            for (const name of currentGroup) {
              packageGroups.set(name, groupName);
            }
            groupIndex++;
          }
          currentGroup = [pkg.name];
          currentGroupSize = pkg.size;
        }
      }

      if (currentGroup.length > 0) {
        const groupName = `group_${groupIndex}`;
        for (const name of currentGroup) {
          packageGroups.set(name, groupName);
        }
      }

      console.log(`Создано ${groupIndex + 1} групп пакетов`);
      console.log(`Целевой размер группы: ${(targetSize / 1024).toFixed(0)}KB`);
      
    } catch (error) {
      console.error('Ошибка при группировке:', error);
      fallbackGrouping();
    }
  }

  async function getPackageSizeFromPackageJson(nodeModulesPath, packageName) {
    try {
      const packageJsonPath = path.join(nodeModulesPath, packageName, 'package.json');
      const content = await fs.readFile(packageJsonPath, 'utf-8');
      const pkg = JSON.parse(content);
      
      if (pkg._size) {
        return pkg._size;
      }
      
      let size = 0;
      if (pkg.dependencies) {
        size += Object.keys(pkg.dependencies).length * 20 * 1024;
      }
      if (pkg.peerDependencies) {
        size += Object.keys(pkg.peerDependencies).length * 10 * 1024;
      }
      
      const largePackages = ['react', 'react-dom', 'antd', '@mui', 'echarts', 'lodash', 'moment'];
      if (largePackages.some(name => packageName.includes(name))) {
        size += 100 * 1024;
      }
      
      return Math.max(size, 10 * 1024); 
    } catch (error) {
      return 50 * 1024; 
    }
  }

  async function getPackagesList(nodeModulesPath) {
    try {
      const items = await fs.readdir(nodeModulesPath);
      const packages = [];
      
      for (const item of items) {
        if (item.startsWith('@')) {
          const scopedPath = path.join(nodeModulesPath, item);
          const scopedItems = await fs.readdir(scopedPath);
          for (const scopedItem of scopedItems) {
            packages.push(`${item}/${scopedItem}`);
          }
        } else if (!item.startsWith('.') && !item.includes('.')) {
          packages.push(item);
        }
      }
      
      return packages;
    } catch (error) {
      return [];
    }
  }


  function fallbackGrouping() {
    const categories = {
      'react': ['react', 'react-dom', 'react-router', 'react-query', 'swr'],
      'ui': ['antd', '@mui', '@emotion', 'chakra-ui', 'mantine', 'semantic-ui'],
      'charts': ['echarts', 'recharts', 'chart.js', 'd3', 'visx'],
      'utils': ['lodash', 'ramda', 'date-fns', 'moment', 'dayjs', 'axios', 'fetch'],
      'forms': ['formik', 'react-hook-form', 'yup', 'zod'],
      'animations': ['framer-motion', 'react-spring', 'gsap', 'animejs'],
    };
    
    for (const [category, packages] of Object.entries(categories)) {
      for (const pkg of packages) {
        packageGroups.set(pkg, category);
      }
    }
  }
}