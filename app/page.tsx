'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { LanguageProvider, useLanguage } from '@/app/context/LanguageContext';
import ImageUploader from '@/app/components/ImageUploader';
import BackgroundSelector, { BackgroundType } from '@/app/components/BackgroundSelector';
import ImagePreview from '@/app/components/ImagePreview';
import LanguageSwitcher from '@/app/components/LanguageSwitcher';
import { removeBackground } from '@/app/lib/remove-bg';
import { validateImageFile } from '@/app/lib/utils';

type ProcessingState = 'idle' | 'uploading' | 'processing' | 'done' | 'error';

function HomePage() {
  const { t } = useLanguage();

  // State
  const [processingState, setProcessingState] = useState<ProcessingState>('idle');
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [transparentImage, setTransparentImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [backgroundType, setBackgroundType] = useState<BackgroundType>('transparent');
  const [customColor, setCustomColor] = useState('#FF0000');
  const [customBgPreview, setCustomBgPreview] = useState<string | null>(null);

  const handleImageSelected = useCallback(async (dataUrl: string, file: File) => {
    setError(null);
    setOriginalImage(dataUrl);
    setProcessingState('uploading');

    try {
      // Convert data URL to Blob for API
      const response = await fetch(dataUrl);
      const blob = await response.blob();

      setProcessingState('processing');

      const result = await removeBackground(blob);

      if (result.success && result.dataUrl) {
        setTransparentImage(result.dataUrl);
        setProcessingState('done');
      } else {
        // Handle no API key case gracefully with a mock for demo
        if (result.error?.includes('not configured') || result.error?.includes('API key')) {
          // For demo purposes when no API key, use the original image
          // In production this would fail properly
          setError(t('error_no_api_key'));
          setTransparentImage(dataUrl); // Show original as fallback
          setProcessingState('done');
        } else {
          setError(t('error_api_failed'));
          setProcessingState('error');
        }
      }
    } catch (err) {
      console.error('Processing error:', err);
      setError(t('error_api_failed'));
      setProcessingState('error');
    }
  }, [t]);

  const handleReset = useCallback(() => {
    setProcessingState('idle');
    setOriginalImage(null);
    setTransparentImage(null);
    setError(null);
    setBackgroundType('transparent');
    setCustomColor('#FF0000');
    setCustomBgPreview(null);
  }, []);

  const handleCustomBgUpload = useCallback((dataUrl: string) => {
    setCustomBgPreview(dataUrl);
    setBackgroundType('custom');
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b border-gray-100 dark:border-gray-800 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <span className="font-bold text-lg text-gray-900 dark:text-white">BG Remover</span>
          </div>

          <div className="flex items-center gap-4">
            <a href="#pricing" className="hidden sm:block text-sm text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
              {t('pricing')}
            </a>
            <LanguageSwitcher />
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1">
        {/* Hero section */}
        <section className="max-w-5xl mx-auto px-4 pt-12 pb-8">
          <div className="text-center mb-10">
            <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 dark:text-white mb-4 tracking-tight">
              {t('hero_title')}
            </h1>
            <p className="text-lg text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
              {t('hero_subtitle')}
            </p>
          </div>

          {/* Upload / Preview area */}
          <div className="max-w-2xl mx-auto">
            {processingState === 'idle' && (
              <ImageUploader onImageSelected={handleImageSelected} />
            )}

            {(processingState === 'uploading' || processingState === 'processing') && (
              <ProcessingView state={processingState} originalImage={originalImage} />
            )}

            {processingState === 'done' && transparentImage && originalImage && (
              <div className="space-y-6">
                <ImagePreview
                  originalImage={originalImage}
                  transparentImage={transparentImage}
                  backgroundType={backgroundType}
                  customColor={customColor}
                  customBgPreview={customBgPreview}
                  onReset={handleReset}
                />

                <div className="card p-4">
                  <BackgroundSelector
                    currentBg={backgroundType}
                    customColor={customColor}
                    customBgPreview={customBgPreview}
                    onBgChange={setBackgroundType}
                    onColorChange={setCustomColor}
                    onCustomBgUpload={handleCustomBgUpload}
                  />
                </div>
              </div>
            )}

            {processingState === 'error' && (
              <div className="card p-8 text-center">
                <div className="mb-4 inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/30">
                  <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <p className="text-gray-700 dark:text-gray-300 mb-1 font-medium">{error}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                  {t('error_api_failed')}
                </p>
                <button onClick={handleReset} className="btn-primary">
                  {t('reset')}
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Features section */}
        <section className="max-w-5xl mx-auto px-4 py-12">
          <h2 className="text-2xl font-bold text-center text-gray-900 dark:text-white mb-10">
            {t('features_title')}
          </h2>
          <div className="grid sm:grid-cols-3 gap-6">
            <FeatureCard
              icon={
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              }
              title={t('features_step1_title')}
              description={t('features_step1_desc')}
            />
            <FeatureCard
              icon={
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              }
              title={t('features_step2_title')}
              description={t('features_step2_desc')}
            />
            <FeatureCard
              icon={
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
              }
              title={t('features_step3_title')}
              description={t('features_step3_desc')}
            />
          </div>
        </section>

        {/* Pricing section */}
        <section id="pricing" className="max-w-5xl mx-auto px-4 py-12">
          <div className="text-center mb-10">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              {t('pricing_title')}
            </h2>
            <p className="text-gray-500 dark:text-gray-400">{t('pricing_subtitle')}</p>
          </div>
          <div className="grid sm:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <PricingCard
              name={t('free_plan')}
              price="$0"
              features={[t('pricing_free_calls'), t('pricing_free_res')]}
              highlighted={false}
            />
            <PricingCard
              name={t('basic_plan')}
              price="$9"
              features={[t('pricing_basic_calls'), t('pricing_basic_res')]}
              highlighted={true}
            />
            <PricingCard
              name={t('pro_plan')}
              price="$19"
              features={[t('pricing_pro_calls'), t('pricing_pro_res'), t('pricing_pro_api')]}
              highlighted={false}
            />
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-100 dark:border-gray-800 py-6">
        <div className="max-w-5xl mx-auto px-4 text-center text-sm text-gray-400 dark:text-gray-500">
          {t('footer_text')}
        </div>
      </footer>
    </div>
  );
}

function ProcessingView({ state, originalImage }: { state: 'uploading' | 'processing'; originalImage: string | null }) {
  const { t } = useLanguage();

  return (
    <div className="card p-8 text-center">
      {originalImage && (
        <div className="mb-6 flex justify-center">
          <div className="relative">
            <img
              src={originalImage}
              alt="Original"
              className="max-h-64 rounded-xl object-contain"
            />
            {/* Spinner overlay */}
            <div className="absolute inset-0 flex items-center justify-center bg-black/20 rounded-xl">
              <div className="bg-white/90 dark:bg-gray-800/90 rounded-xl px-6 py-4 flex flex-col items-center gap-2 shadow-xl">
                <svg className="animate-spin w-8 h-8 text-primary-500" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                <p className="text-sm font-medium text-gray-700 dark:text-gray-200">
                  {state === 'uploading' ? t('uploading') : t('removing_bg')}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
      {!originalImage && (
        <div className="flex flex-col items-center gap-4">
          <svg className="animate-spin w-10 h-10 text-primary-500" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <p className="text-gray-600 dark:text-gray-300">
            {state === 'uploading' ? t('uploading') : t('processing')}
          </p>
        </div>
      )}
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="card p-6 text-center hover:shadow-lg transition-shadow">
      <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 mb-4">
        {icon}
      </div>
      <h3 className="font-semibold text-gray-900 dark:text-white mb-2">{title}</h3>
      <p className="text-sm text-gray-500 dark:text-gray-400">{description}</p>
    </div>
  );
}

function PricingCard({ name, price, features, highlighted }: { name: string; price: string; features: string[]; highlighted: boolean }) {
  return (
    <div className={`card p-6 flex flex-col ${highlighted ? 'ring-2 ring-primary-500 shadow-primary-500/20 shadow-xl' : ''}`}>
      {highlighted && (
        <div className="mb-3">
          <span className="text-xs font-semibold bg-primary-100 dark:bg-primary-900/40 text-primary-600 dark:text-primary-400 px-2 py-1 rounded-full">
            Most Popular
          </span>
        </div>
      )}
      <h3 className="font-semibold text-gray-900 dark:text-white mb-1">{name}</h3>
      <div className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
        {price}
        <span className="text-sm font-normal text-gray-400">/mo</span>
      </div>
      <ul className="space-y-2 flex-1">
        {features.map((f, i) => (
          <li key={i} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
            <svg className="w-4 h-4 text-green-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            {f}
          </li>
        ))}
      </ul>
      <button className={highlighted ? 'btn-primary w-full mt-4' : 'btn-secondary w-full mt-4'}>
        {highlighted ? 'Get Started' : 'Coming Soon'}
      </button>
    </div>
  );
}

export default function Page() {
  return (
    <LanguageProvider>
      <HomePage />
    </LanguageProvider>
  );
}
