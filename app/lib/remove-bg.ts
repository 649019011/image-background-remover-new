/**
 * Remove background using Remove.bg API
 */

export interface RemoveBackgroundResult {
  success: boolean;
  dataUrl?: string;
  error?: string;
}

export async function removeBackground(imageBlob: Blob): Promise<RemoveBackgroundResult> {
  try {
    const formData = new FormData();
    formData.append('image_file', imageBlob, 'image.png');

    const response = await fetch('/api/remove-bg', {
      method: 'POST',
      body: formData,
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      console.error('Remove.bg API error:', result.error || response.status);
      return { success: false, error: result.error || `API error: ${response.status}` };
    }

    return { success: true, dataUrl: result.dataUrl };
  } catch (err) {
    console.error('Remove background error:', err);
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Unknown error',
    };
  }
}

/**
 * Apply a solid color background to a transparent image
 */
export function applySolidBackground(
  transparentImageDataUrl: string,
  color: string // hex color e.g. '#FF0000' or '#ffffff'
): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Failed to get canvas context'));
        return;
      }

      // Draw solid color
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw the transparent image on top
      ctx.drawImage(img, 0, 0);

      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = () => reject(new Error('Failed to load image'));
    img.src = transparentImageDataUrl;
  });
}

/**
 * Apply a custom background image to a transparent image
 */
export function applyCustomBackground(
  transparentImageDataUrl: string,
  backgroundImageDataUrl: string
): Promise<string> {
  return new Promise((resolve, reject) => {
    let bgImg: HTMLImageElement | null = null;
    let fgImg: HTMLImageElement | null = null;
    let loaded = 0;

    const checkComplete = () => {
      loaded++;
      if (loaded === 2 && fgImg && bgImg) {
        const canvas = document.createElement('canvas');
        canvas.width = fgImg.naturalWidth;
        canvas.height = fgImg.naturalHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Failed to get canvas context'));
          return;
        }

        // Draw background scaled to match foreground size
        ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height);

        // Draw foreground on top
        ctx.drawImage(fgImg, 0, 0);

        resolve(canvas.toDataURL('image/png'));
      }
    };

    fgImg = new Image();
    fgImg.onload = checkComplete;
    fgImg.onerror = () => reject(new Error('Failed to load foreground image'));
    fgImg.src = transparentImageDataUrl;

    bgImg = new Image();
    bgImg.onload = checkComplete;
    bgImg.onerror = () => reject(new Error('Failed to load background image'));
    bgImg.src = backgroundImageDataUrl;
  });
}
