/**
 * Migration Script: Update all frontend components to use centralized API configuration
 * 
 * This script replaces hardcoded localhost:5000 URLs with centralized API endpoints
 * 
 * Usage: node migrate-to-centralized-api.js
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Mapping of old URLs to new API_ENDPOINTS
const urlMappings = [
  // Auth endpoints
  { old: "'http://localhost:5000/api/auth/login/staff'", new: "API_ENDPOINTS.auth.loginStaff", import: true },
  { old: "'http://localhost:5000/api/auth/login/student'", new: "API_ENDPOINTS.auth.loginStudent", import: true },
  { old: "'http://localhost:5000/api/auth/profile'", new: "API_ENDPOINTS.auth.profile", import: true },
  
  // Landing endpoints
  { old: "'http://localhost:5000/api/landing/info'", new: "API_ENDPOINTS.landing.info", import: true },
  { old: "'http://localhost:5000/api/landing/gallery'", new: "API_ENDPOINTS.landing.gallery", import: true },
  { old: "'http://localhost:5000/api/landing/staff'", new: "API_ENDPOINTS.landing.staff", import: true },
  { old: "'http://localhost:5000/api/landing/statistics'", new: "API_ENDPOINTS.landing.statistics", import: true },
  { old: "'http://localhost:5000/api/landing/contact'", new: "API_ENDPOINTS.landing.contact", import: true },
  { old: "'http://localhost:5000/api/landing/admission-request'", new: "API_ENDPOINTS.landing.admissionRequest", import: true },
  { old: "'http://localhost:5000/api/landing/job-application'", new: "API_ENDPOINTS.landing.jobApplication", import: true },
  
  // Admin endpoints
  { old: "'http://localhost:5000/api/admin/staff'", new: "API_ENDPOINTS.admin.staff", import: true },
  { old: "'http://localhost:5000/api/admin/students'", new: "API_ENDPOINTS.admin.students", import: true },
  { old: "'http://localhost:5000/api/admin/subjects'", new: "API_ENDPOINTS.admin.subjects", import: true },
  { old: "'http://localhost:5000/api/admin/classes'", new: "API_ENDPOINTS.admin.classes", import: true },
  { old: "'http://localhost:5000/api/admin/sessions'", new: "API_ENDPOINTS.admin.sessions", import: true },
  { old: "'http://localhost:5000/api/admin/tasks'", new: "API_ENDPOINTS.admin.tasks", import: true },
  { old: "'http://localhost:5000/api/admin/result-access'", new: "API_ENDPOINTS.admin.resultAccess", import: true },
  
  // Admission endpoints
  { old: "'http://localhost:5000/api/admission/students'", new: "API_ENDPOINTS.admission.students", import: true },
  { old: "'http://localhost:5000/api/admission/requests'", new: "API_ENDPOINTS.admission.requests", import: true },
  { old: "'http://localhost:5000/api/admission/students/graduated'", new: "API_ENDPOINTS.admission.graduatedStudents", import: true },
];

// Dynamic URL patterns that need special handling
const dynamicPatterns = [
  {
    pattern: /`http:\/\/localhost:5000\/api\/admission\/students\/search\?q=\$\{([^}]+)\}`/g,
    replacement: 'API_ENDPOINTS.admission.searchStudents($1)'
  },
  {
    pattern: /`http:\/\/localhost:5000\/api\/admission\/students\/class\/\$\{([^}]+)\}`/g,
    replacement: 'API_ENDPOINTS.admission.studentsByClass($1)'
  },
  {
    pattern: /`http:\/\/localhost:5000\/api\/admission\/letter\/\$\{([^}]+)\}`/g,
    replacement: 'API_ENDPOINTS.admission.letter($1)'
  },
  {
    pattern: /`http:\/\/localhost:5000\/api\/admin\/staff\/\$\{([^}]+)\}`/g,
    replacement: '`${API_ENDPOINTS.admin.staff}/${$1}`'
  },
  {
    pattern: /`http:\/\/localhost:5000\/api\/admin\/students\/\$\{([^}]+)\}`/g,
    replacement: '`${API_ENDPOINTS.admin.students}/${$1}`'
  },
  {
    pattern: /`http:\/\/localhost:5000\/api\/admin\/subjects\/\$\{([^}]+)\}`/g,
    replacement: '`${API_ENDPOINTS.admin.subjects}/${$1}`'
  },
  {
    pattern: /`http:\/\/localhost:5000\/api\/admin\/sessions\/\$\{([^}]+)\}`/g,
    replacement: '`${API_ENDPOINTS.admin.sessions}/${$1}`'
  },
  {
    pattern: /`http:\/\/localhost:5000\/api\/admin\/tasks\/\$\{([^}]+)\}`/g,
    replacement: '`${API_ENDPOINTS.admin.tasks}/${$1}`'
  },
  {
    pattern: /`http:\/\/localhost:5000\/api\/admission\/students\/\$\{([^}]+)\}`/g,
    replacement: '`${API_ENDPOINTS.admission.students}/${$1}`'
  },
  {
    pattern: /`http:\/\/localhost:5000\/api\/admission\/requests\/\$\{([^}]+)\}`/g,
    replacement: '`${API_ENDPOINTS.admission.requests}/${$1}`'
  },
];

function getAllFiles(dirPath, arrayOfFiles = []) {
  const files = fs.readdirSync(dirPath);

  files.forEach((file) => {
    const filePath = path.join(dirPath, file);
    if (fs.statSync(filePath).isDirectory()) {
      if (!filePath.includes('node_modules') && !filePath.includes('.git')) {
        arrayOfFiles = getAllFiles(filePath, arrayOfFiles);
      }
    } else if (file.endsWith('.jsx') || file.endsWith('.js')) {
      arrayOfFiles.push(filePath);
    }
  });

  return arrayOfFiles;
}

function addImportIfNeeded(content) {
  // Check if import already exists
  if (content.includes("from '../config/api'") || content.includes("from './config/api'")) {
    return content;
  }

  // Find the last import statement
  const importRegex = /^import .+ from .+;$/gm;
  const imports = content.match(importRegex);
  
  if (imports && imports.length > 0) {
    const lastImport = imports[imports.length - 1];
    const lastImportIndex = content.lastIndexOf(lastImport);
    const insertPosition = lastImportIndex + lastImport.length;
    
    // Determine the correct relative path based on file location
    const relativePath = '../config/api'; // Default for most files
    
    return content.slice(0, insertPosition) + 
           `\nimport { API_ENDPOINTS } from '${relativePath}';` +
           content.slice(insertPosition);
  }
  
  return content;
}

function migrateFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let modified = false;
  let needsImport = false;

  // Skip config files themselves
  if (filePath.includes('/config/api')) {
    return;
  }

  // Replace simple URL mappings
  urlMappings.forEach(({ old, new: newUrl, import: needsImportFlag }) => {
    if (content.includes(old)) {
      content = content.replace(new RegExp(old.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), newUrl);
      modified = true;
      if (needsImportFlag) {
        needsImport = true;
      }
    }
  });

  // Replace dynamic patterns
  dynamicPatterns.forEach(({ pattern, replacement }) => {
    if (pattern.test(content)) {
      content = content.replace(pattern, replacement);
      modified = true;
      needsImport = true;
    }
  });

  // Add import if needed
  if (needsImport) {
    content = addImportIfNeeded(content);
  }

  // Write back if modified
  if (modified) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`✅ Migrated: ${path.relative(process.cwd(), filePath)}`);
    return true;
  }

  return false;
}

// Main execution
const srcDir = path.join(__dirname, 'src');
const files = getAllFiles(srcDir);

console.log(`Found ${files.length} files to check...\n`);

let migratedCount = 0;
files.forEach((file) => {
  if (migrateFile(file)) {
    migratedCount++;
  }
});

console.log(`\n✨ Migration complete! Updated ${migratedCount} files.`);
console.log('\nNext steps:');
console.log('1. Review the changes');
console.log('2. Test the application');
console.log('3. Commit the changes');
