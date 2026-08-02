import { TextField, SelectField } from '../onboarding/Field';
import FileUpload from '../onboarding/FileUpload';
import { uploadLabDoc } from '../../lib/labApi';
import { LAB_TYPES } from './constants';

export default function StepLabIdentity({ form, setField, errors }) {
  return (
    <div className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          label="Lab name"
          required
          value={form.labName}
          onChange={(e) => setField('labName', e.target.value)}
          error={errors.labName}
          placeholder="e.g. City Diagnostics"
        />
        <SelectField
          label="Lab type"
          required
          options={LAB_TYPES}
          value={form.labType}
          onChange={(e) => setField('labType', e.target.value)}
          error={errors.labType}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          label="Owner / contact name"
          required
          value={form.ownerName}
          onChange={(e) => setField('ownerName', e.target.value)}
          error={errors.ownerName}
          placeholder="Full name"
        />
        <TextField
          label="Registration / licence number"
          required
          value={form.registrationNumber}
          onChange={(e) => setField('registrationNumber', e.target.value)}
          error={errors.registrationNumber}
          placeholder="e.g. NABL-12345"
        />
      </div>

      <FileUpload
        label="Owner government ID (for records)"
        docType="idProof"
        required
        uploadFn={uploadLabDoc}
        value={form.idProofUrl}
        onUploaded={(url) => setField('idProofUrl', url)}
        error={errors.idProofUrl}
      />

      <FileUpload
        label="Lab logo / photo (optional)"
        docType="logo"
        uploadFn={uploadLabDoc}
        value={form.logoUrl}
        onUploaded={(url) => setField('logoUrl', url)}
        error={errors.logoUrl}
      />
    </div>
  );
}
