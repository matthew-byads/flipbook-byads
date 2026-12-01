import { useEffect, useRef } from "react";

type ImagePopupProps = {
    imageUrl: string;
    onClose: () => void;
};

export function ImagePopup({ imageUrl, onClose }: ImagePopupProps) {
    const dialogRef = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        const originalStyle = window.getComputedStyle(document.body).overflow;
        document.body.style.overflow = "hidden";

        const dialogEl = dialogRef.current;
        if (dialogEl && !dialogEl.open) {
            dialogEl.showModal();
        }

        return () => {
            document.body.style.overflow = originalStyle;
        };
    }, []);

    const handleClose = () => {
        const dialogEl = dialogRef.current;
        if (dialogEl && dialogEl.open) {
            dialogEl.close();
        }
        onClose();
    };

    return (
        <dialog
            ref={dialogRef}
            onClick={(e) => {
                if (e.target === dialogRef.current) {
                    handleClose();
                }
            }}
            className="fixed inset-0 z-[200] w-full h-full max-w-full max-h-full bg-black/90 backdrop-blur-md flex items-center justify-center p-4 border-none outline-none overflow-hidden"
        >
            <div className="relative w-full max-w-4xl max-h-[90vh] bg-black rounded-2xl overflow-hidden shadow-2xl border border-white/10 animate-in zoom-in-95 duration-200 flex items-center justify-center">
                <button
                    onClick={handleClose}
                    className="absolute top-4 right-4 z-50 p-2.5 rounded-full bg-black/60 hover:bg-black text-white/80 hover:text-white transition-all border border-white/10 hover:scale-110 active:scale-95 shadow-md flex items-center justify-center cursor-pointer"
                    aria-label="Close image"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>

                <div className="w-full h-full flex items-center justify-center bg-black p-2">
                    {imageUrl ? (
                        <img
                            src={imageUrl}
                            alt="Size guide"
                            className="max-w-full max-h-[85vh] object-contain"
                        />
                    ) : (
                        <div className="text-white text-sm font-semibold p-6 text-center">
                            Invalid image URL.
                        </div>
                    )}
                </div>
            </div>
        </dialog>
    );
}
