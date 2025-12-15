import { createPortal } from 'react-dom';
import { useEffect, useRef } from 'react';

export default function Modal({ children, open, onClose, className = '' }) {
    const dialog = useRef();

    useEffect(() => {
        const node = dialog.current;
        if (!node) return;
        if (open) {
            if (!node.open) node.showModal();
        } else {
            if (node.open) node.close();
        }
    }, [open]);

    return createPortal(
        <dialog ref={dialog} className={`modal ${className}`} onClose={onClose}>
            {children}</dialog>,
        document.getElementById('modal')
    );
}