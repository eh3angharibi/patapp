"use client";
import React, { useState, useRef } from "react";
import { FaUpload, FaTimes, FaFileImage, FaFileAudio, FaSpinner } from "react-icons/fa";
import { uploadFile, validateFile, formatFileSize } from "../../lib/uploadService";

const FileUpload = ({ 
  type = "image", // "image" یا "audio"
  onUpload, 
  onRemove, 
  currentFile = null,
  disabled = false 
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState(null);
  const [audioDuration, setAudioDuration] = useState(0);
  const fileInputRef = useRef(null);
  // دریافت مدت زمان فایل صوتی
  const getAudioDuration = (url) => {
    return new Promise((resolve) => {
      const audio = new Audio(url);
      audio.addEventListener('loadedmetadata', () => {
        const duration = Math.round(audio.duration);
        setAudioDuration(duration);
        resolve(duration);
      });
      audio.addEventListener('error', () => {
        setAudioDuration(0);
        resolve(0);
      });
    });
  };

  // فرمت زمان
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (disabled) return;
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleFileSelect = async (file) => {
    if (!file) return;

    setError(null);
    setIsUploading(true);
    setUploadProgress(0);

    try {
      // اعتبارسنجی فایل
      const validation = validateFile(file, type);
      if (!validation.valid) {
        setError(validation.message);
        return;
      }

      // اپلود فایل با نمایش پیشرفت
      const result = await uploadFile(file, type, (progress) => {
        setUploadProgress(progress);
      });
      
      if (result.success) {
        // دریافت مدت زمان برای فایل‌های صوتی
        if (type === 'audio' && result.url) {
          const duration = await getAudioDuration(result.url);
          result.duration = duration;
        }
        onUpload(result);
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError(err.message || 'خطا در اپلود فایل');
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const handleFileInputChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleRemove = () => {
    if (currentFile && onRemove) {
      onRemove(currentFile);
    }
    setError(null);
  };

  const openFileDialog = () => {
    if (!disabled) {
      fileInputRef.current?.click();
    }
  };

  const getTypeInfo = () => {
    if (type === "image") {
      return {
        icon: FaFileImage,
        label: "تصویر",
        accept: "image/jpeg,image/jpg,image/png,image/gif,image/webp",
        maxSize: "10MB"
      };
    } else {
      return {
        icon: FaFileAudio,
        label: "فایل صوتی",
        accept: "audio/mpeg,audio/mp3,audio/wav,audio/ogg,audio/m4a",
        maxSize: "50MB"
      };
    }
  };

  const typeInfo = getTypeInfo();
  const IconComponent = typeInfo.icon;

  if (currentFile) {
    return (
      <div className="border border-gray-300 rounded-lg p-4 bg-gray-50">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <IconComponent className="w-8 h-8 text-green-600" />
            <div>
              <p className="font-medium text-gray-900">{currentFile.filename}</p>
              <p className="text-sm text-gray-500">
                {currentFile.formattedSize || formatFileSize(currentFile.size)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleRemove}
            disabled={disabled}
            className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-full transition-colors disabled:opacity-50"
          >
            <FaTimes className="w-4 h-4" />
          </button>
        </div>
        
        {/* پیش‌نمایش تصویر */}
        {type === "image" && currentFile.url && (
          <div className="mt-3">
            <img
              src={currentFile.url}
              alt="پیش‌نمایش"
              className="max-w-full h-auto rounded-lg shadow-sm"
              style={{ maxHeight: '200px' }}
              onError={(e) => {
                e.target.style.display = 'none';
              }}
            />
          </div>
        )}
        
        {/* پیش‌نمایش فایل صوتی */}
        {type === "audio" && currentFile.url && (
          <div className="mt-3 bg-black/10 rounded-lg p-3">
            <div className="mb-2">
              <audio
                controls
                className="w-full"
                preload="metadata"
                onLoadedMetadata={(e) => {
                  setAudioDuration(Math.round(e.target.duration));
                }}
              >
                <source src={currentFile.url} type="audio/mpeg" />
                <source src={currentFile.url} type="audio/wav" />
                <source src={currentFile.url} type="audio/ogg" />
                مرورگر شما از پخش فایل صوتی پشتیبانی نمی‌کند.
              </audio>
            </div>
            {audioDuration > 0 && (
              <p className="text-sm text-gray-600 text-center">
                مدت زمان: {formatTime(audioDuration)}
              </p>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div
        className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
          isDragging
            ? "border-green-400 bg-green-50"
            : "border-gray-300 hover:border-gray-400"
        } ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={openFileDialog}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={typeInfo.accept}
          onChange={handleFileInputChange}
          className="hidden"
          disabled={disabled}
        />
        
        {isUploading ? (
          <div className="flex flex-col items-center gap-3">
            <FaSpinner className="w-8 h-8 text-green-600 animate-spin" />
            <div className="w-full max-w-xs">
              <div className="text-center text-sm text-gray-600 mb-1">
                <span>{uploadProgress}% - در حال اپلود...</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-green-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                ></div>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <FaUpload className="w-8 h-8 text-gray-400" />
            <div>
              <p className="text-sm font-medium text-gray-900">
                {typeInfo.label} را اینجا بکشید یا کلیک کنید
              </p>
              <p className="text-xs text-gray-500">
                حداکثر اندازه: {typeInfo.maxSize}
              </p>
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="text-red-600 text-sm bg-red-50 border border-red-200 rounded p-2">
          {error}
        </div>
      )}
    </div>
  );
};

export default FileUpload;
