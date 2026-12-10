/*
 * Photo upload field with circular Avatar preview, file validation, and remove option.
 * Course concept: File inputs, async upload or deferred preview, controlled state callback.
 */
import { useState, useRef } from 'react';
import { createPhotoPreviewDataUrl, uploadPhoto, validatePhotoFile } from '../services/photoService.js';
import Avatar from './Avatar.jsx';
import '../styles/PhotoUploadField.css';

function PhotoUploadField({
  photo,
  name,
  onChange,
  disabled = false,
  label = 'Photo',
  required = false,
  helperText = '',
  deferUpload = false,
  onFileSelect = null,
  inputId = 'sf-photo',
}) {
  const [errorText, setErrorText] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const fileRef = useRef(null);

  async function handleFileChange(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) {
      return;
    }

    const validationError = validatePhotoFile(file);
    if (validationError) {
      setErrorText(validationError);
      event.target.value = '';
      return;
    }

    setErrorText('');
    setIsUploading(true);
    try {
      const url = deferUpload
        ? await createPhotoPreviewDataUrl(file)
        : await uploadPhoto(file);
      onChange(url);
      if (onFileSelect) onFileSelect(file);
    } catch (error) {
      setErrorText(error.message || 'Upload failed.');
    } finally {
      setIsUploading(false);
      event.target.value = '';
    }
  }

  function handleRemove() {
    setErrorText('');
    onChange('');
    if (onFileSelect) onFileSelect(null);
    if (fileRef.current) {
      fileRef.current.value = '';
    }
  }

  return (
    <div className="photo-field">
      <label htmlFor={inputId} className="input-label">
        {label}
        {required && <span className="input-required" aria-hidden="true"> *</span>}
      </label>
      <div className="photo-field-row">
        <Avatar src={photo} name={name} size={56} />
        <div className="photo-field-controls">
          <input
            ref={fileRef}
            id={inputId}
            type="file"
            accept="image/png, image/jpeg, image/webp"
            onChange={handleFileChange}
            disabled={disabled || isUploading}
            aria-label={label}
            aria-required={required ? 'true' : undefined}
            className="photo-file-input"
          />
          {photo && (
            <button
              type="button"
              className="photo-remove-btn"
              onClick={handleRemove}
              disabled={disabled || isUploading}
            >
              Remove photo
            </button>
          )}
          {isUploading && <span className="input-helper-text">Uploading...</span>}
          {!isUploading && helperText && <span className="input-helper-text">{helperText}</span>}
        </div>
      </div>
      {errorText && (
        <span className="input-error-text" role="alert">{errorText}</span>
      )}
    </div>
  );
}

export default PhotoUploadField;
