import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class FileService {
  constructor() {
    this.uploadsPath = path.join(__dirname, '../../uploads');
    this.documentsPath = path.join(__dirname, '../../documents');
    
    // Ensure directories exist
    this.ensureDirectories();
  }

  ensureDirectories() {
    const dirs = [this.uploadsPath, this.documentsPath];
    
    for (const dir of dirs) {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
        console.log(`Directory creata: ${dir}`);
      }
    }
  }

  /**
   * Crea directory per progetto
   */
  createProjectDirectory(projectId) {
    const projectDir = path.join(this.uploadsPath, projectId);
    if (!fs.existsSync(projectDir)) {
      fs.mkdirSync(projectDir, { recursive: true });
    }
    return projectDir;
  }

  /**
   * Lista file in una directory
   */
  listFiles(directory) {
    const fullPath = path.join(this.uploadsPath, directory);
    
    if (!fs.existsSync(fullPath)) {
      return [];
    }

    return fs.readdirSync(fullPath).map(file => {
      const filePath = path.join(fullPath, file);
      const stat = fs.statSync(filePath);
      
      return {
        name: file,
        path: filePath,
        size: stat.size,
        modified: stat.mtime,
        isDirectory: stat.isDirectory()
      };
    });
  }

  /**
   * Elimina file
   */
  deleteFile(filePath) {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      return true;
    }
    return false;
  }

  /**
   * Elimina directory e contenuto
   */
  deleteDirectory(directory) {
    const fullPath = path.join(this.uploadsPath, directory);
    
    if (fs.existsSync(fullPath)) {
      fs.rmSync(fullPath, { recursive: true, force: true });
      return true;
    }
    return false;
  }

  /**
   * Ottieni dimensione totale uploads
   */
  getTotalSize() {
    return this.getDirectorySize(this.uploadsPath);
  }

  getDirectorySize(directory) {
    let size = 0;

    if (!fs.existsSync(directory)) {
      return 0;
    }

    const files = fs.readdirSync(directory);
    
    for (const file of files) {
      const filePath = path.join(directory, file);
      const stat = fs.statSync(filePath);
      
      if (stat.isDirectory()) {
        size += this.getDirectorySize(filePath);
      } else {
        size += stat.size;
      }
    }

    return size;
  }

  /**
   * Formatta dimensione file
   */
  formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  /**
   * Lista documenti template (documents/)
   */
  listTemplateDocuments() {
    if (!fs.existsSync(this.documentsPath)) {
      return [];
    }

    return fs.readdirSync(this.documentsPath).map(file => {
      const filePath = path.join(this.documentsPath, file);
      const stat = fs.statSync(filePath);
      
      return {
        name: file,
        path: filePath,
        size: stat.size,
        sizeFormatted: this.formatFileSize(stat.size),
        modified: stat.mtime
      };
    });
  }
}

export default new FileService();

