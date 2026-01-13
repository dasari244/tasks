import React, { useEffect } from 'react';
import { X, ZoomIn, ZoomOut, Download } from 'lucide-react';
import './ImagePreview.css';

export default function ImagePreview({ imageUrl, onClose }) {
    useEffect(() => {
        // Prevent body scroll when modal is open
        document.body.style.overflow = 'hidden';

        // Handle escape key
        const handleEscape = (e) => {
            if (e.key === 'Escape') onClose();
        };
        document.addEventListener('keydown', handleEscape);

        return () => {
            document.body.style.overflow = '';
            document.removeEventListener('keydown', handleEscape);
        };
    }, [onClose]);

    const handleDownload = () => {
        const link = document.createElement('a');
        link.href = imageUrl;
        link.download = 'task-image.jpg';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="image-preview-overlay" onClick={onClose}>
            <div className="image-preview-header">
                <button className="btn btn-icon btn-ghost" onClick={handleDownload}>
                    <Download size={24} />
                </button>
                <button className="btn btn-icon btn-ghost" onClick={onClose}>
                    <X size={24} />
                </button>
            </div>

            <div className="image-preview-container" onClick={e => e.stopPropagation()}>
                <img
                    src={imageUrl}
                    alt="Preview"
                    className="full-image"
                    onClick={onClose}
                />
            </div>
        </div>
    );
}
