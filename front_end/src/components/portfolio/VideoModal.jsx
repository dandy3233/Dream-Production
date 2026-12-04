import Modal from '../common/Modal';

export default function VideoModal({ item, onClose }) {
  return (
    <Modal isOpen={Boolean(item)} onClose={onClose} title={item?.title || 'Showreel'}>
      {item?.mediaUrl && (
        <video src={item.mediaUrl} controls autoPlay className="w-full rounded-lg bg-black" />
      )}
    </Modal>
  );
}
