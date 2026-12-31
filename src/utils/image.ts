/**
 * Compresses large mobile images client-side before uploading to Supabase Storage.
 * Resizes widest dimension to maxWidth (default 1600px) and encodes as WebP/JPEG.
 */
export async function compressImage(
  file: File,
  maxWidth = 1600,
  quality = 0.8,
): Promise<{ file: File; previewUrl: string }> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = objectUrl;
    });

    const scale = img.width > maxWidth ? maxWidth / img.width : 1;
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable');
    ctx.drawImage(img, 0, 0, width, height);

    const targetType = 'image/webp';
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, targetType, quality),
    );

    if (!blob || blob.size >= file.size) {
      const fallbackUrl = await fileToDataUrl(file);
      return { file, previewUrl: fallbackUrl };
    }

    const baseName = file.name.replace(/\.[^.]+$/, '') || 'photo';
    const compressedFile = new File([blob], `${baseName}.webp`, { type: targetType });
    const previewUrl = await fileToDataUrl(compressedFile);
    return { file: compressedFile, previewUrl };
  } catch {
    const fallbackUrl = await fileToDataUrl(file);
    return { file, previewUrl: fallbackUrl };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
