'use client';

import React, { useMemo } from 'react';
import { useLanguage } from '@/app/context/LanguageContext';
import { downloadDataUrl, resizeImageDataUrl } from '@/app/lib/utils';
import { applySolidBackground, applyCustomBackground } from '@/app/lib/remove-bg';
import { BackgroundType } from './BackgroundSelector';

interface ImagePreviewProps {
  originalImage: string;
  transparentImage: string;
  backgroundType: BackgroundType;
  customColor: string;
  customBgPreview: string | null;
  onReset: () => void;
}

export default function ImagePreview({
  originalImage,
  transparentImage,
  backgroundType,
  customColor,
  customBgPreview,
  onReset,
}: ImagePreviewProps) {
  const { t } = useLanguage();

  const finalImage = useMemo(async () => {
    if (backgroundType === 'transparent') {
      return transparentImage;
    }

    if (backgroundType === 'white') {
      return applySolidBackground(transparentImage, '#FFFFFF');
    }

    if (backgroundType === 'color') {
      return applySolidBackground(transparentImage, customColor);
    }

    if (backgroundType === 'custom' && customBgPreview) {
      return applyCustomBackground(transparentImage, customBgPreview);
    }

    return transparentImage;
  }, [backgroundType, transparentImage, customColor, customBgPreview]);

  // Render preview based on background type
  const renderPreview = () => {
    if (backgroundType === 'transparent') {
      return (
        <div className="checkerboard-dark dark:checkerboard rounded-xl overflow-hidden">
          <img
            src={transparentImage}
            alt="Preview"
            className="max-w-full max-h-96 object-contain"
          />
        </div>
      );
    }

    if (backgroundType === 'white') {
      return (
        <div className="bg-white rounded-xl overflow-hidden">
          <img
            src={transparentImage}
            alt="Preview"
            className="max-w-full max-h-96 object-contain"
          />
        </div>
      );
    }

    // For color/custom, we'll render dynamically
    return (
      <PreviewRenderer
        transparentImage={transparentImage}
        backgroundType={backgroundType}
        customColor={customColor}
        customBgPreview={customBgPreview}
      />
    );
  };

  return (
    <div className="space-y-6">
      {/* Image preview area */}
      <div className="card p-4">
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm font-medium text-gray-600 dark:text-gray-300">
            {t('preview')}
          </p>
          <button
            onClick={onReset}
            className="btn-secondary text-sm py-1.5 px-3"
          >
            {t('reset')}
          </button>
        </div>
        <div className="flex justify-center">
          {renderPreview()}
        </div>
      </div>

      {/* Download button */}
      <DownloadButton
        transparentImage={transparentImage}
        backgroundType={backgroundType}
        customColor={customColor}
        customBgPreview={customBgPreview}
      />
    </div>
  );
}

// Separate component to handle async preview rendering
function PreviewRenderer({
  transparentImage,
  backgroundType,
  customColor,
  customBgPreview,
}: {
  transparentImage: string;
  backgroundType: BackgroundType;
  customColor: string;
  customBgPreview: string | null;
}) {
  const [src, setSrc] = React.useState<string>(transparentImage);

  React.useEffect(() => {
    let cancelled = false;

    async function compute() {
      if (backgroundType === 'transparent') {
        return transparentImage;
      }
      if (backgroundType === 'white') {
        return applySolidBackground(transparentImage, '#FFFFFF');
      }
      if (backgroundType === 'color') {
        return applySolidBackground(transparentImage, customColor);
      }
      if (backgroundType === 'custom' && customBgPreview) {
        return applyCustomBackground(transparentImage, customBgPreview);
      }
      return transparentImage;
    }

    compute().then((result) => {
      if (!cancelled) setSrc(result);
    });

    return () => {
      cancelled = true;
    };
  }, [backgroundType, transparentImage, customColor, customBgPreview]);

  return (
    <div
      className="rounded-xl overflow-hidden"
      style={{
        backgroundColor:
          backgroundType === 'white'
            ? '#FFFFFF'
            : backgroundType === 'color'
            ? customColor
            : 'transparent',
        backgroundImage:
          backgroundType === 'custom' && customBgPreview
            ? `url(${customBgPreview})`
            : 'none',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <img src={src} alt="Preview" className="max-w-full max-h-96 object-contain" />
    </div>
  );
}

// Download button with async processing
function DownloadButton({
  transparentImage,
  backgroundType,
  customColor,
  customBgPreview,
}: {
  transparentImage: string;
  backgroundType: BackgroundType;
  customColor: string;
  customBgPreview: string | null;
}) {
  const { t } = useLanguage();
  const [isDownloading, setIsDownloading] = React.useState(false);

  const handleDownload = async () => {
    setIsDownloading(true);

    try {
      let dataUrl: string;

      if (backgroundType === 'transparent') {
        dataUrl = transparentImage;
      } else if (backgroundType === 'white') {
        dataUrl = await applySolidBackground(transparentImage, '#FFFFFF');
      } else if (backgroundType === 'color') {
        dataUrl = await applySolidBackground(transparentImage, customColor);
      } else if (backgroundType === 'custom' && customBgPreview) {
        dataUrl = await applyCustomBackground(transparentImage, customBgPreview);
      } else {
        dataUrl = transparentImage;
      }

      // Free tier: resize to 720p
      const resized = await resizeImageDataUrl(dataUrl, 1280);
      const timestamp = Date.now();
      downloadDataUrl(resized, `background-removed-${timestamp}.png`);
    } catch (err) {
      console.error('Download error:', err);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <button
      onClick={handleDownload}
      disabled={isDownloading}
      className="btn-primary w-full flex items-center justify-center gap-2"
    >
      {isDownloading ? (
        <>
          <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          {t('processing')}
        </>
      ) : (
        <>
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          {t('download_720p')}
        </>
      )}
    </button>
  );
}
