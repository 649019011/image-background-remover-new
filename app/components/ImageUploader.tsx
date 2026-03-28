'use client';

import React, { useCallback, useState } from 'react';
import { useLanguage } from '@/app/context/LanguageContext';
import { validateImageFile, fileToDataUrl } from '@/app/lib/utils';
import { TranslationKey } from '@/app/lib/i18n';

interface ImageUploaderProps {
  onImageSelected: (originalDataUrl: string, file: File) => void;
  disabled?: boolean;
}

export default function ImageUploader({ onImageSelected, disabled }: ImageUploaderProps) {
  const { t } = useLanguage();
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = useCallback(
    async (file: File) => {
      setError(null);
      const validation = validateImageFile(file);
      if (!validation.valid) {
        const keyMap: Record<string, TranslationKey> = {
          INVALID_FORMAT: 'error_invalid_format',
          FILE_TOO_BIG: 'error_file_too_big',
        };
        setError(t(keyMap[validation.error!] || 'error_invalid_format'));
        return;
      }

      try {
        const dataUrl = await fileToDataUrl(file);
        onImageSelected(dataUrl, file);
      } catch {
        setError(t('error_invalid_format'));
      }
    },
    [onImageSelected, t]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      if (disabled) return;
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [disabled, handleFile]
  );

  const handleDragOver = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      if (!disabled) setIsDragging(true);
    },
    [disabled]
  );

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
      // Reset input so same file can be selected again
      e.target.value = '';
    },
    [handleFile]
  );

  return (
    <div className="w-full">
      <label
        htmlFor="image-upload"
        className={`
          relative flex flex-col items-center justify-center w-full h-80
          border-2 border-dashed rounded-2xl cursor-pointer
          transition-all duration-200
          ${isDragging
            ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 scale-[1.01]'
            : 'border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 hover:border-primary-400 hover:bg-gray-50 dark:hover:bg-gray-800'
          }
          ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        `}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        <input
          id="image-upload"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          onChange={handleInputChange}
          disabled={disabled}
        />

        {/* Upload icon */}
        <div className={`mb-4 p-4 rounded-full bg-primary-100 dark:bg-primary-900/40 ${isDragging ? 'animate-bounce' : ''}`}>
          <svg
            className="w-10 h-10 text-primary-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
        </div>

        <p className="mb-2 text-lg font-semibold text-gray-700 dark:text-gray-200">
          {t('upload_button')}
        </p>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
          {t('drag_drop')}
        </p>
        <p className="text-xs text-gray-400 dark:text-gray-500">
          {t('upload_hint')}
        </p>

        {error && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2">
            <div className="bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-sm px-4 py-2 rounded-lg">
              {error}
            </div>
          </div>
        )}
      </label>
    </div>
  );
}
