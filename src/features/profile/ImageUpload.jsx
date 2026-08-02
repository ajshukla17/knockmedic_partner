import { useRef, useState } from 'react';
import { MAX_UPLOAD_BYTES, ALLOWED_UPLOAD_MIME } from '../../lib/doctorApi';
import { MAX_UPLOAD_MB, ACCEPTED_UPLOAD } from '../onboarding/constants';

// Profile photo / logo uploader.
//  - shape="circle" (doctor avatar) | "square" (lab logo)
//  - empty  -> dashed Upload Drop Zone with a Surgical-Blue icon
//  - filled -> image preview with a "Change photo" pill overlay
export default function ImageUpload({
  value, onUploaded, uploadFn, docType = 'photo', shape = 'circle', label = 'photo', size = 'h-32 w-32',
}) {
  const inputRef = useRef(null);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');

  const radius = shape === 'circle' ? 'rounded-full' : 'rounded-2xl';

  const pick = () => inputRef.current?.click();

  const handleFile = async (file) => {
    if (!file) return;
    setError('');
    if (!ALLOWED_UPLOAD_MIME.includes(file.type)) {
      return setError('Use a JPG, PNG, or WEBP image.');
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      return setError(`Image is too large (max ${MAX_UPLOAD_MB} MB).`);
    }
    setStatus('uploading');
    try {
      const url = await uploadFn(file, docType);
      if (!url) throw new Error('no url');
      onUploaded(url);
      setStatus('done');
    } catch (err) {
      setStatus('error');
      setError(err?.response?.data?.message || 'Upload failed. Please try another image.');
    }
  };

  return (
    <div className="flex flex-col items-center">
      {value ? (
        <div className={`group relative ${size} ${radius} overflow-hidden ring-1 ring-border`}>
          <img src={value} alt={label} className="h-full w-full object-cover" />
          <button
            type="button"
            onClick={pick}
            disabled={status === 'uploading'}
            className={`absolute inset-0 flex items-end justify-center bg-obsidian/0 pb-2 transition group-hover:bg-obsidian/35`}
          >
            <span className="rounded-pill bg-white/95 px-3 py-1 text-xs font-medium text-obsidian opacity-0 shadow-sm transition group-hover:opacity-100">
              {status === 'uploading' ? 'Uploading…' : 'Change photo'}
            </span>
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={pick}
          disabled={status === 'uploading'}
          className={`flex ${size} ${radius} flex-col items-center justify-center gap-1.5 border border-dashed border-[#e1e9f0] bg-cloud-gray/60 text-center transition hover:border-slate disabled:opacity-60`}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="text-surgical-blue">
            <path d="M12 5v14M5 12h14" />
          </svg>
          <span className="px-2 text-[11px] font-medium text-charcoal">
            {status === 'uploading' ? 'Uploading…' : `Upload ${label}`}
          </span>
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_UPLOAD}
        className="hidden"
        onChange={(e) => { handleFile(e.target.files?.[0]); e.target.value = ''; }}
      />
      {error && <p className="mt-2 max-w-[12rem] text-center text-[13px] text-[#c0533f]">{error}</p>}
    </div>
  );
}
