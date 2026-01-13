import React from 'react';
import { Check, AlertCircle, Info } from 'lucide-react';
import './Toast.css';

export default function Toast({ message, type = 'info' }) {
    const icons = {
        success: <Check size={18} />,
        error: <AlertCircle size={18} />,
        warning: <AlertCircle size={18} />,
        info: <Info size={18} />
    };

    return (
        <div className="toast-container">
            <div className={`toast toast-${type}`}>
                {icons[type]}
                <span>{message}</span>
            </div>
        </div>
    );
}
