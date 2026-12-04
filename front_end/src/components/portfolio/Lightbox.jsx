import Modal from '../common/Modal';

export default function Lightbox({ item, onClose }) {
  return (
    <Modal isOpen={Boolean(item)} onClose={onClose} title={item?.title || ''}>
      {item?.mediaUrl && <img src={item.mediaUrl} alt={item.title} className="w-full rounded-lg" />}
      {item?.description && <p className="mt-4 text-sm text-slateBrand">{item.description}</p>}
    </Modal>
  );
}
