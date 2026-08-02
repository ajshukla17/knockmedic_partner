import { TextField, SelectField, NumberField } from './Field';
import FileUpload from './FileUpload';
import { SPECIALIZATIONS, STATE_COUNCILS } from './constants';

export default function StepIdentity({ form, setField, errors }) {
  return (
    <div className="space-y-5">
      <TextField
        label="Full name"
        required
        value={form.fullName}
        onChange={(e) => setField('fullName', e.target.value)}
        error={errors.fullName}
        placeholder="Dr. Jane Doe"
      />

      <FileUpload
        label="Medical degree certificate (MBBS or equivalent)"
        docType="degree"
        value={form.registrationDocumentUrl}
        skipped={form.degreeCertificateStatus === 'skipped'}
        onUploaded={(url) => {
          setField('registrationDocumentUrl', url);
          setField('degreeCertificateStatus', url ? 'uploaded' : 'not_submitted');
        }}
        onSkip={() => {
          setField('registrationDocumentUrl', '');
          setField('degreeCertificateStatus', 'skipped');
        }}
        onUnskip={() => {
          setField('degreeCertificateStatus', 'not_submitted');
        }}
        error={errors.registrationDocumentUrl}
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          label="Medical council registration number"
          required
          value={form.medicalRegistrationNumber}
          onChange={(e) => setField('medicalRegistrationNumber', e.target.value)}
          error={errors.medicalRegistrationNumber}
          placeholder="e.g. MH-2011-45678"
        />
        <TextField
          label="State medical council"
          required
          list="council-list"
          value={form.issuingCouncil}
          onChange={(e) => setField('issuingCouncil', e.target.value)}
          error={errors.issuingCouncil}
          placeholder="Select or type"
          hint="Choose from the list or type your council"
        />
        <datalist id="council-list">
          {STATE_COUNCILS.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
      </div>

      <FileUpload
        label="Government ID (for records)"
        docType="idProof"
        value={form.idProofUrl}
        skipped={form.governmentIdStatus === 'skipped'}
        onUploaded={(url) => {
          setField('idProofUrl', url);
          setField('governmentIdStatus', url ? 'uploaded' : 'not_submitted');
        }}
        onSkip={() => {
          setField('idProofUrl', '');
          setField('governmentIdStatus', 'skipped');
        }}
        onUnskip={() => {
          setField('governmentIdStatus', 'not_submitted');
        }}
        error={errors.idProofUrl}
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <SelectField
          label="Specialization"
          required
          placeholder="Select specialization"
          options={SPECIALIZATIONS}
          value={form.specialization}
          onChange={(e) => setField('specialization', e.target.value)}
          error={errors.specialization}
        />
        <NumberField
          label="Years of experience"
          required
          min={0}
          max={60}
          value={form.experienceYears}
          onChange={(e) => setField('experienceYears', e.target.value)}
          error={errors.experienceYears}
          placeholder="e.g. 8"
        />
      </div>

      <TextField
        label="Qualifications (optional)"
        value={form.qualificationsText}
        onChange={(e) => setField('qualificationsText', e.target.value)}
        hint="Comma-separated, e.g. MBBS, MD, DNB"
        placeholder="MBBS, MD"
      />
    </div>
  );
}
