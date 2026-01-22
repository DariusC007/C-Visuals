import { readFileSync, readdirSync, existsSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { LessonSchema, ManifestSchema } from '../src/schemas';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const LESSONS_DIR = join(__dirname, '../public/lessons');
const MANIFEST_PATH = join(LESSONS_DIR, 'manifest.json');

interface ValidationError {
  file: string;
  errors: string[];
}

const validationErrors: ValidationError[] = [];
let totalLessons = 0;
let validLessons = 0;

// Color codes for terminal output
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

function log(message: string, color: string = colors.reset): void {
  console.log(`${color}${message}${colors.reset}`);
}

function validateManifest(): boolean {
  log('\n📋 Validating manifest.json...', colors.cyan);
  
  if (!existsSync(MANIFEST_PATH)) {
    log('  ❌ manifest.json not found!', colors.red);
    validationErrors.push({
      file: 'manifest.json',
      errors: ['File not found'],
    });
    return false;
  }

  try {
    const content = readFileSync(MANIFEST_PATH, 'utf-8');
    const data = JSON.parse(content);
    const result = ManifestSchema.safeParse(data);

    if (!result.success) {
      const errors = result.error.errors.map(
        (e) => `${e.path.join('.')}: ${e.message}`
      );
      validationErrors.push({
        file: 'manifest.json',
        errors,
      });
      log('  ❌ Invalid manifest schema:', colors.red);
      errors.forEach((e) => log(`    - ${e}`, colors.red));
      return false;
    }

    log(`  ✅ Valid manifest with ${result.data.lessons.length} lesson entries`, colors.green);
    return true;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    validationErrors.push({
      file: 'manifest.json',
      errors: [message],
    });
    log(`  ❌ Parse error: ${message}`, colors.red);
    return false;
  }
}

function findLessonFiles(dir: string): string[] {
  const files: string[] = [];
  
  if (!existsSync(dir)) {
    return files;
  }

  const entries = readdirSync(dir, { withFileTypes: true });
  
  for (const entry of entries) {
    const fullPath = join(dir, entry.name);
    
    if (entry.isDirectory()) {
      files.push(...findLessonFiles(fullPath));
    } else if (entry.isFile() && entry.name.endsWith('.json') && entry.name !== 'manifest.json') {
      files.push(fullPath);
    }
  }
  
  return files;
}

function validateLesson(filePath: string): boolean {
  const relativePath = filePath.replace(LESSONS_DIR, '').replace(/^[/\\]/, '');
  totalLessons++;
  
  try {
    const content = readFileSync(filePath, 'utf-8');
    const data = JSON.parse(content);
    const result = LessonSchema.safeParse(data);

    if (!result.success) {
      const errors = result.error.errors.map(
        (e) => `${e.path.join('.')}: ${e.message}`
      );
      validationErrors.push({
        file: relativePath,
        errors,
      });
      log(`  ❌ ${relativePath}`, colors.red);
      errors.slice(0, 3).forEach((e) => log(`    - ${e}`, colors.yellow));
      if (errors.length > 3) {
        log(`    ... and ${errors.length - 3} more errors`, colors.yellow);
      }
      return false;
    }

    // Additional semantic validations
    const lesson = result.data;
    const semanticErrors: string[] = [];

    // Check version in filename matches version in content
    const versionMatch = relativePath.match(/-v(\d+)\.json$/);
    if (versionMatch) {
      const fileVersion = parseInt(versionMatch[1], 10);
      if (fileVersion !== lesson.version) {
        semanticErrors.push(
          `Version mismatch: filename has v${fileVersion}, content has version ${lesson.version}`
        );
      }
    }

    // Check that step IDs are unique
    const stepIds = new Set<string>();
    for (const step of lesson.steps) {
      if (stepIds.has(step.id)) {
        semanticErrors.push(`Duplicate step ID: ${step.id}`);
      }
      stepIds.add(step.id);
    }

    // Check line numbers are within reasonable range
    const codeLines = lesson.codeTemplate.split('\n').length;
    for (const step of lesson.steps) {
      if (step.lineNumber > codeLines) {
        semanticErrors.push(
          `Step ${step.id}: lineNumber ${step.lineNumber} exceeds code template (${codeLines} lines)`
        );
      }
    }

    if (semanticErrors.length > 0) {
      validationErrors.push({
        file: relativePath,
        errors: semanticErrors,
      });
      log(`  ⚠️  ${relativePath} (semantic issues)`, colors.yellow);
      semanticErrors.forEach((e) => log(`    - ${e}`, colors.yellow));
      return false;
    }

    validLessons++;
    log(`  ✅ ${relativePath} (${lesson.steps.length} steps)`, colors.green);
    return true;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    validationErrors.push({
      file: relativePath,
      errors: [message],
    });
    log(`  ❌ ${relativePath}: ${message}`, colors.red);
    return false;
  }
}

function validateAllLessons(): void {
  log('\n📚 Validating lesson files...', colors.cyan);
  
  const lessonFiles = findLessonFiles(LESSONS_DIR);
  
  if (lessonFiles.length === 0) {
    log('  ⚠️  No lesson files found', colors.yellow);
    return;
  }

  for (const file of lessonFiles) {
    validateLesson(file);
  }
}

function checkManifestConsistency(): void {
  log('\n🔗 Checking manifest-lesson consistency...', colors.cyan);
  
  if (!existsSync(MANIFEST_PATH)) {
    log('  ⚠️  Skipping - manifest.json not found', colors.yellow);
    return;
  }

  try {
    const manifestContent = readFileSync(MANIFEST_PATH, 'utf-8');
    const manifest = JSON.parse(manifestContent);
    const issues: string[] = [];

    for (const entry of manifest.lessons) {
      const { id, category, latestVersion, availableVersions } = entry;
      
      for (const version of availableVersions) {
        const expectedPath = join(LESSONS_DIR, category, `${id}-v${version}.json`);
        
        if (!existsSync(expectedPath)) {
          issues.push(
            `Missing file for ${id} v${version}: expected ${category}/${id}-v${version}.json`
          );
        }
      }

      if (!availableVersions.includes(latestVersion)) {
        issues.push(
          `${id}: latestVersion ${latestVersion} not in availableVersions [${availableVersions.join(', ')}]`
        );
      }
    }

    if (issues.length > 0) {
      validationErrors.push({
        file: 'manifest-consistency',
        errors: issues,
      });
      issues.forEach((issue) => log(`  ⚠️  ${issue}`, colors.yellow));
    } else {
      log('  ✅ All manifest entries have corresponding lesson files', colors.green);
    }
  } catch (error) {
    log(`  ❌ Error checking consistency: ${error}`, colors.red);
  }
}

function printSummary(): void {
  log('\n' + '═'.repeat(60), colors.blue);
  log('📊 VALIDATION SUMMARY', colors.blue);
  log('═'.repeat(60), colors.blue);
  
  log(`\nLessons validated: ${validLessons}/${totalLessons}`);
  
  if (validationErrors.length === 0) {
    log('\n✅ All validations passed!', colors.green);
  } else {
    log(`\n❌ ${validationErrors.length} file(s) with errors:`, colors.red);
    for (const { file, errors } of validationErrors) {
      log(`\n  ${file}:`, colors.yellow);
      errors.forEach((e) => log(`    • ${e}`, colors.reset));
    }
  }
  
  log('\n' + '═'.repeat(60), colors.blue);
}

// Main execution
function main(): void {
  log('\n🚀 C++ Visual Bac - Lesson Validator', colors.cyan);
  log('═'.repeat(60), colors.cyan);
  
  validateManifest();
  validateAllLessons();
  checkManifestConsistency();
  printSummary();
  
  // Exit with error code if validation failed
  if (validationErrors.length > 0) {
    process.exit(1);
  }
}

main();
