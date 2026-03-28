'use client';

import React, { useState, useCallback } from 'react';
import { useLanguage } from '@/app/context/LanguageContext';

export type BackgroundType = 'transparent' | 'white' | 'color' | 'custom';

interface BackgroundSelectorProps {
  currentBg: BackgroundType;
  customColor: string;
  customBgPreview: string | null;
  onBgChange: (type: BackgroundType) => void;
  onColorChange: (color: string) => void;
  onCustomBgUpload: (dataUrl: string) => void;
  disabled?: boolean;
}

const PRESET_COLORS = [
  '#FF0000', '#FF6B00', '#FFD700', '#00FF00',
  '#00FFFF', '#0066FF', '#8000FF', '#FF00FF',
  '#000000', '#808080', '#C0C0C0', '#FFFFFF',
];

export default function BackgroundSelector({
  currentBg,
  customColor,
  customBgPreview,
  onBgChange,
  onColorChange,
  onCustomBgUpload,
  disabled,
}: BackgroundSelectorProps) {
  const { t } = useLanguage();
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [colorInput, setColorInput] = useState(customColor);

  const handleColorInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setColorInput(e.target.value);
    if (/^#[0-9A-Fa-f]{6}$/.test(e.target.value)) {
      onColorChange(e.target.value);
    }
  };

  const handleColorPreset = (color: string) => {
    setColorInput(color);
    onColorChange(color);
  };

  const handleCustomBgFile = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = () => {
        onCustomBgUpload(reader.result as string);
      };
      reader.readAsDataURL(file);
      e.target.value = '';
    },
    [onCustomBgUpload]
  );

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-gray-600 dark:text-gray-300">
        {t('change_background')}
      </p>

      <div className="grid grid-cols-4 gap-2">
        {/* Transparent */}
        <button
          onClick={() => onBgChange('transparent')}
          disabled={disabled}
          className={`
            flex flex-col items-center gap-1 p-3 rounded-xl border-2 transition-all
            ${currentBg === 'transparent'
              ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30 ring-2 ring-primary-500/30'
              : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
            }
            ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
          `}
        >
          <div className="checkerboard w-10 h-10 rounded-lg border border-gray-200 dark:border-gray-600" />
          <span className="text-xs text-gray-600 dark:text-gray-400">{t('transparent_bg')}</span>
        </button>

        {/* White */}
        <button
          onClick={() => onBgChange('white')}
          disabled={disabled}
          className={`
            flex flex-col items-center gap-1 p-3 rounded-xl border-2 transition-all
            ${currentBg === 'white'
              ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30 ring-2 ring-primary-500/30'
              : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
            }
            ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
          `}
        >
          <div className="w-10 h-10 rounded-lg bg-white border border-gray-200" />
          <span className="text-xs text-gray-600 dark:text-gray-400">{t('white_bg')}</span>
        </button>

        {/* Color */}
        <button
          onClick={() => {
            onBgChange('color');
            setShowColorPicker(true);
          }}
          disabled={disabled}
          className={`
            flex flex-col items-center gap-1 p-3 rounded-xl border-2 transition-all
            ${currentBg === 'color'
              ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30 ring-2 ring-primary-500/30'
              : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
            }
            ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
          `}
        >
          <div
            className="w-10 h-10 rounded-lg border-2 border-gray-300"
            style={{ backgroundColor: customColor }}
          />
          <span className="text-xs text-gray-600 dark:text-gray-400">{t('color_bg')}</span>
        </button>

        {/* Custom */}
        <button
          onClick={() => onBgChange('custom')}
          disabled={disabled}
          className={`
            flex flex-col items-center gap-1 p-3 rounded-xl border-2 transition-all
            ${currentBg === 'custom'
              ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30 ring-2 ring-primary-500/30'
              : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
            }
            ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
          `}
        >
          {customBgPreview ? (
            <img
              src={customBgPreview}
              alt="Custom background"
              className="w-10 h-10 rounded-lg object-cover border border-gray-200 dark:border-gray-600"
            />
          ) : (
            <div className="w-10 h-10 rounded-lg bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 flex items-center justify-center">
              <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            </div>
          )}
          <span className="text-xs text-gray-600 dark:text-gray-400">{t('custom_bg')}</span>
        </button>
      </div>

      {/* Color picker */}
      {showColorPicker && currentBg === 'color' && (
        <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl space-y-3">
          <div className="flex items-center gap-3">
            <input
              type="color"
              value={customColor}
              onChange={(e) => {
                setColorInput(e.target.value);
                onColorChange(e.target.value);
              }}
              className="w-12 h-10 rounded-lg cursor-pointer border-0"
            />
            <input
              type="text"
              value={colorInput}
              onChange={handleColorInputChange}
              placeholder="#FF0000"
              maxLength={7}
              className="flex-1 px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
            <button
              onClick={() => setShowColorPicker(false)}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {PRESET_COLORS.map((color) => (
              <button
                key={color}
                onClick={() => handleColorPreset(color)}
                className={`
                  w-8 h-8 rounded-lg border-2 transition-transform hover:scale-110
                  ${customColor === color ? 'border-primary-500 ring-2 ring-primary-500/30' : 'border-gray-200 dark:border-gray-700'}
                `}
                style={{ backgroundColor: color }}
                title={color}
              />
            ))}
          </div>
        </div>
      )}

      {/* Custom background upload */}
      {currentBg === 'custom' && (
        <label
          htmlFor="custom-bg-upload"
          className="flex items-center gap-2 text-sm text-primary-600 dark:text-primary-400 cursor-pointer hover:underline"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          {t('custom_bg_hint')}
          <input
            id="custom-bg-upload"
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={handleCustomBgFile}
          />
        </label>
      )}
    </div>
  );
}
