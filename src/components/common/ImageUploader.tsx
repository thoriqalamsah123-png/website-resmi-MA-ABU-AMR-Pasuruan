import React, { useState, useRef } from 'react';
import { UploadCloud, X, RefreshCw, Check } from 'lucide-react';
import { CompressOptions } from '../../utils/imageUpload';
import { uploadImageFile, UploadedMediaResult } from '../../utils/mediaUploadService';

interface ImageUploaderProps {
  label: string;
  value?: string;
  onChange: (dataUrl: string) => void;
  onUploadMeta?: (meta: UploadedMediaResult) => void;
  onReset?: () => void;
  onProcessingChange?: (isProcessing: boolean) => void;
  aspectRatio?: 'square' | 'video' | 'portrait' | 'auto';
  helperText?: string;
  compressOptions?: CompressOptions;
  folder?: 'cover' | 'inline' | 'general';
  className?: string;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  label,
  value,
  onChange,
  onUploadMeta,
  onReset,
  onProcessingChange,
  aspectRatio = 'auto',
  helperText,
  compressOptions = {},
  folder = 'general',
  className = '',
}) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [justUploaded, setJustUploaded] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const getAspectClass = () => {
    switch (aspectRatio) {
      case 'square':
        return 'aspect-square';
      case 'video':
        return 'aspect-[16/9]';
      case 'portrait':
        return 'aspect-[3/4]';
      default:
        return 'min-h-[160px]';
    }
  };

  const processFile = async (file: File) => {
    if (isProcessing) return; // Prevent duplicate clicks/submissions while uploading
    setErrorMsg('');
    setIsProcessing(true);
    onProcessingChange?.(true);
    try {
      const result = await uploadImageFile(file, {
        ...compressOptions,
        folder,
      });
      // Replace current image ONLY after the new upload/compression finishes cleanly
      onChange(result.url);
      onUploadMeta?.(result);
      setJustUploaded(true);
      setTimeout(() => setJustUploaded(false), 2500);
    } catch (err: unknown) {
      // Old `value` remains preserved if replacement fails
      if (err instanceof Error) {
        setErrorMsg(err.message);
      } else {
        setErrorMsg('Gagal memproses gambar yang diupload.');
      }
    } finally {
      setIsProcessing(false);
      onProcessingChange?.(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
    e.target.value = '';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!isProcessing) setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (!isProcessing && e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className={`space-y-2 ${className}`}>
      <div className="flex items-center justify-between">
        <label className="block text-xs font-semibold text-[#141923]">{label}</label>
        {value && onReset && !isProcessing && (
          <button
            type="button"
            onClick={onReset}
            className="text-[11px] text-[#4B5565] hover:text-[#13294B] font-medium flex items-center gap-1 cursor-pointer"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Reset Default</span>
          </button>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/svg+xml"
        onChange={handleFileChange}
        className="hidden"
      />

      {value ? (
        <div className="relative rounded-xl border border-[#E2DDD3] overflow-hidden bg-[#EFECE4] group shadow-xs">
          <div className={`w-full ${getAspectClass()} flex items-center justify-center p-2 bg-[#F8F6F1]`}>
            <img
              src={value}
              alt={label}
              className="max-h-full max-w-full object-contain rounded-lg shadow-2xs"
            />
          </div>

          {isProcessing ? (
            <div className="absolute inset-0 bg-[#0B1B34]/75 flex flex-col items-center justify-center gap-2 text-white text-xs font-medium">
              <RefreshCw className="w-5 h-5 animate-spin text-[#E0BE74]" />
              <span>Mengunggah & mengoptimalkan gambar...</span>
            </div>
          ) : (
            <div className="absolute inset-0 bg-[#0B1B34]/65 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity flex items-center justify-center gap-2 p-4">
              <button
                type="button"
                disabled={isProcessing}
                onClick={() => fileInputRef.current?.click()}
                className="px-3 py-1.5 bg-white text-[#141923] text-xs font-medium rounded-lg hover:bg-[#F8F6F1] shadow transition-colors flex items-center gap-1 cursor-pointer"
              >
                <UploadCloud className="w-3.5 h-3.5 text-[#13294B]" />
                <span>Ganti Gambar</span>
              </button>
              <button
                type="button"
                disabled={isProcessing}
                onClick={() => onChange('')}
                className="p-1.5 bg-red-600 text-white rounded-lg hover:bg-red-700 shadow transition-colors cursor-pointer"
                title="Hapus gambar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {justUploaded && !isProcessing && (
            <div className="absolute top-2 right-2 bg-[#13294B] text-white text-[11px] px-2.5 py-0.5 rounded-md flex items-center gap-1 shadow">
              <Check className="w-3 h-3 text-[#E0BE74]" />
              <span>Siap</span>
            </div>
          )}
        </div>
      ) : (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => !isProcessing && fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-colors ${
            isDragging
              ? 'border-[#13294B] bg-[#EBF0F7]/70'
              : 'border-[#E2DDD3] hover:border-[#13294B] hover:bg-[#F8F6F1] bg-white'
          } ${isProcessing ? 'opacity-60 pointer-events-none' : ''}`}
        >
          <div className="flex flex-col items-center justify-center space-y-2">
            <div className="w-10 h-10 rounded-full bg-[#EBF0F7] text-[#13294B] flex items-center justify-center">
              {isProcessing ? (
                <RefreshCw className="w-5 h-5 animate-spin" />
              ) : (
                <UploadCloud className="w-5 h-5" />
              )}
            </div>
            <div>
              <p className="text-xs font-semibold text-[#141923]">
                {isProcessing ? 'Mengunggah & mengompres gambar...' : 'Klik untuk Upload Gambar'}
              </p>
              <p className="text-[11px] text-[#4B5565] mt-0.5">atau seret & lepas file ke sini</p>
            </div>
            <p className="text-[10px] text-[#4B5565]">
              Format JPG, PNG, WebP, SVG (Maks. 15 MB, otomatis dioptimalkan)
            </p>
          </div>
        </div>
      )}

      {errorMsg && <p className="text-xs text-red-600 font-medium">{errorMsg}</p>}
      {helperText && !errorMsg && <p className="text-[11px] text-[#4B5565]">{helperText}</p>}
    </div>
  );
};
