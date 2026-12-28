
import Button from "../atoms/Button";

function Modal({
  isOpen,
  onClose,
  title,
  children,
  onSubmit
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-xl bg-white shadow-2xl">

        <div className="flex items-center justify-between border-b p-5">
          <h2 className="text-lg font-bold text-slate-800">
            {title}
          </h2>

          <button
            type="button"
            onClick={onClose}
            className="text-xl text-slate-500 hover:text-red-600"
          >
            &times;
          </button>
        </div>

        <form onSubmit={onSubmit} className="space-y-4 p-5">
          {children}

          <div className="flex justify-end gap-2 pt-3">
            <Button
              variant="secondary"
              onClick={onClose}
            >
              Batal
            </Button>

            <Button type="submit">
              Simpan
            </Button>
          </div>
        </form>

      </div>
    </div>
  );
}

export default Modal;
