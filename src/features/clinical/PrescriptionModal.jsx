import Modal from '../ui/Modal';
import PrescriptionForm from './PrescriptionForm';

// Centered-modal host for the shared PrescriptionForm. Used from the clinic
// consultation detail and the post-consultation appointment detail. The video
// call uses the same PrescriptionForm inside a side drawer instead.
export default function PrescriptionModal({ appointment, onClose }) {
  return (
    <Modal title="Write Prescription" onClose={onClose} maxWidth="max-w-2xl">
      <PrescriptionForm appointment={appointment} />
    </Modal>
  );
}
