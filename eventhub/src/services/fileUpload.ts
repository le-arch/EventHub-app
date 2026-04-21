import { filesAPI } from './api';

export interface UploadOptions {
  onProgress?: (progress: number) => void;
  projectId?: string;
}

export const uploadFile = async (
  file: File,
  options: UploadOptions = {}
): Promise<{ url: string; filename: string; size: number }> => {
  const { onProgress, projectId } = options;
  
  try {
    const response = await filesAPI.uploadFile(file, projectId);
    
    if (onProgress) {
      onProgress(100);
    }
    
    return response.data;
  } catch (error) {
    if (onProgress) {
      onProgress(0);
    }
    throw error;
  }
};

export const uploadMultipleFiles = async (
  files: File[],
  options: UploadOptions = {}
): Promise<Array<{ url: string; filename: string; size: number }>> => {
  const results = [];
  
  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const progress = (value: number) => {
      if (options.onProgress) {
        const overallProgress = ((i * 100) + value) / files.length;
        options.onProgress(overallProgress);
      }
    };
    
    const result = await uploadFile(file, { ...options, onProgress: progress });
    results.push(result);
  }
  
  return results;
};

export const getFileUrl = (filename: string): string => {
  return `/api/files/${filename}`;
};

export const downloadFile = (url: string, filename?: string) => {
  const link = document.createElement('a');
  link.href = url;
  if (filename) {
    link.download = filename;
  }
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const validateFileSize = (file: File, maxSizeMB: number = 10): boolean => {
  const maxSizeBytes = maxSizeMB * 1024 * 1024;
  return file.size <= maxSizeBytes;
};

export const validateFileType = (file: File, allowedTypes: string[]): boolean => {
  const fileExtension = file.name.split('.').pop()?.toLowerCase();
  return allowedTypes.some(type => {
    if (type.startsWith('.')) {
      return fileExtension === type.slice(1);
    }
    return file.type.startsWith(type);
  });
};

export const getFileIcon = (filename: string): string => {
  const ext = filename.split('.').pop()?.toLowerCase();
  
  const iconMap: Record<string, string> = {
    pdf: '📄',
    doc: '📝',
    docx: '📝',
    txt: '📃',
    jpg: '🖼️',
    jpeg: '🖼️',
    png: '🖼️',
    gif: '🖼️',
    mp4: '🎥',
    mp3: '🎵',
    zip: '📦',
    rar: '📦',
  };
  
  return iconMap[ext || ''] || '📎';
};