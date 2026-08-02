import { useRef, useState } from 'react';
import { uploadDoctorDoc, MAX_UPLOAD_BYTES, ALLOWED_UPLOAD_MIME } from '../../lib/doctorApi';
import { MAX_UPLOAD_MB, ACCEPTED_UPLOAD } from './constants';

export default function FileUpload({
  label, docType, required, value, onUploaded, error, uploadFn = uploadDoctorDoc,
  skipped, onSkip, onUnskip,
}) {
  const inputRef = useRef(null);
  const [status, setStatus] = useState(value ? 'done' : 'idle');
  const [localError, setLocalError] = useState('');
  const [fileName, setFileName] = useState('');

  const validate = (file) => {
    if (!ALLOWED_UPLOAD_MIME.includes(file.type)) {
      return 'Unsupported file type. Upload a PDF, JPG, PNG, or WEBP.';
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      return `File is too large (max ${MAX_UPLOAD_MB} MB). Please upload a smaller file.`;
    }
    return '';
  };

  const handleFile = async (file) => {
    if (!file) return;
    setLocalError('');
    const clientError = validate(file);
    if (clientError) {
      setStatus('error');
      setLocalError(clientError);
      return;
    }
    setFileName(file.name);
    setStatus('uploading');
    try {
      const url = await uploadFn(file, docType);
      if (!url) throw new Error('Upload did not return a URL');
      setStatus('done');
      onUploaded(url);
    } catch (err) {
      setStatus('error');
      setLocalError(
        err?.response?.data?.message ||
          'Upload failed — the file may be unreadable. Please try a clearer copy.'
      );
      onUploaded('');
    }
  };

  const shownError = localError || error;
  const isImage = value && /\.(jpg|jpeg|png|webp)(\?|$)/i.test(value);

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-sm font-medium text-navy">
          {label} {required ? <span className="text-red-500">*</span> : <span className="text-xs text-text-tertiary font-normal">(Optional for now)</span>}
        </span>
        {!required && !skipped && onSkip && (
          <button
            type="button"
            onClick={onSkip}
            className="text-xs font-medium text-primary hover:text-primary-hover hover:underline cursor-pointer"
          >
            Skip for now →
          </button>
        )}
      </div>

      {skipped ? (
        <div className="rounded-xl border-2 border-dashed border-amber-300/80 bg-amber-50/60 p-4 transition">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-700 text-xs font-bold">
                ⌛
              </span>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-amber-900">Skipped for now</p>
                <p className="text-xs text-amber-700 truncate">You can upload this document later from your dashboard.</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onUnskip?.()}
              className="shrink-0 rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-amber-900 transition hover:bg-amber-100 cursor-pointer"
            >
              Upload now
            </button>
          </div>
        </div>
      ) : (
        <div
          className={[
            'rounded-xl border-2 border-dashed p-4 transition',
            shownError ? 'border-red-400 bg-red-50' : 'border-border bg-primary-lighter',
          ].join(' ')}
        >
          {status === 'done' && value ? (
            <div className="flex items-center gap-3">
              {isImage ? (
                <img src={value} alt="" className="h-12 w-12 rounded-lg object-cover ring-1 ring-border" />
              ) : (
                <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary-lighter text-primary">
                  ✓
                </span>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-navy">{fileName || 'Uploaded'}</p>
                <p className="text-xs text-primary">Uploaded</p>
              </div>
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="rounded-lg border border-border px-3 py-1.5 text-sm text-text-secondary transition hover:bg-surface-secondary hover:text-navy cursor-pointer"
              >
                Replace
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={status === 'uploading'}
              className="flex w-full flex-col items-center gap-1 py-3 text-center disabled:opacity-60 cursor-pointer"
            >
              <span className="text-sm font-medium text-primary">
                {status === 'uploading' ? 'Uploading...' : 'Click to upload'}
              </span>
              <span className="text-xs text-text-tertiary">
                PDF, JPG, PNG or WEBP · up to {MAX_UPLOAD_MB} MB
              </span>
            </button>
          )}

          <input
            ref={inputRef}
            type="file"
            accept={ACCEPTED_UPLOAD}
            className="hidden"
            onChange={(e) => {
              handleFile(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
        </div>
      )}

      {shownError && !skipped && <p className="mt-1 text-xs text-red-600">{shownError}</p>}
    </div>
  );
}

