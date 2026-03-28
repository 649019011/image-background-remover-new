'use client';

import React from 'react';
import { useLanguage } from '@/app/context/LanguageContext';
import { Language } from '@/app/lib/i18n';

export default function LanguageSwitcher() {
  const { lang, setLang, t } = useLanguage();

  return (
    <div className="flex items-center gap-1 bg-gray-100 dark:bg-gray-800 rounded-xl p-1">
      <button
        onClick={() => setLang('en')}
        className={`
          px-3 py-1.5 text-sm font-medium rounded-lg transition-all duration-200
          ${lang === 'en'
            ? 'bg-white dark:bg-gray-700 text-primary-600 dark:text-primary-400 shadow-sm'
            : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
          }
        `}
        title="English"
      >
        EN
      </button>
      <button
        onClick={() => setLang('zh')}
        className={`
          px-3 py-1.5 text-sm font-medium rounded-lg transition-all duration-200
          ${lang === 'zh'
            ? 'bg-white dark:bg-gray-700 text-primary-600 dark:text-primary-400 shadow-sm'
            : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
          }
        `}
        title="中文"
      >
        中文
      </button>
    </div>
  );
}
