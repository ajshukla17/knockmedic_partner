// Static single-source list mirrored from the backend Doctor model
// (SPECIALIZATIONS in doctor.model.js). The /doctors/specializations endpoint
// only returns specializations already in use, so for a fresh DB this static
// list is the reliable dropdown source.
export const SPECIALIZATIONS = [
  'General Physician', 'Cardiologist', 'Dermatologist', 'Neurologist',
  'Orthopedist', 'Pediatrician', 'Psychiatrist', 'Gynecologist',
  'Ophthalmologist', 'ENT Specialist', 'Urologist', 'Oncologist',
  'Endocrinologist', 'Pulmonologist', 'Gastroenterologist', 'Nephrologist',
  'Radiologist', 'Anesthesiologist', 'Surgeon', 'Emergency Medicine', 'Other',
];

// The backend stores issuingCouncil as free text; there's no council-list
// endpoint. We offer these common councils as a datalist while still allowing
// free text entry.
export const STATE_COUNCILS = [
  'Medical Council of India',
  'National Medical Commission',
  'Andhra Pradesh Medical Council',
  'Delhi Medical Council',
  'Gujarat Medical Council',
  'Karnataka Medical Council',
  'Maharashtra Medical Council',
  'Tamil Nadu Medical Council',
  'Telangana State Medical Council',
  'Uttar Pradesh Medical Council',
  'West Bengal Medical Council',
];

export const AVAILABILITY_PRESETS = [
  { value: 'weekdays_9_6', label: 'Weekdays 9:00 AM – 6:00 PM' },
  { value: 'weekdays_10_7', label: 'Weekdays 10:00 AM – 7:00 PM' },
  { value: 'all_week_9_6', label: 'All week 9:00 AM – 6:00 PM' },
  { value: 'custom_later', label: "I'll set this up later" },
];

// Mirrors backend Cloudinary limits.
export const MAX_UPLOAD_MB = 10;
export const ACCEPTED_UPLOAD = '.pdf,.jpg,.jpeg,.png,.webp';

// Default map center (India) when no pin is chosen yet.
export const DEFAULT_MAP_CENTER = { lat: 20.5937, lng: 78.9629 };
