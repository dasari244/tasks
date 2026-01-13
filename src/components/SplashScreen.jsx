import React, { useState, useEffect } from 'react';
import { CheckCircle2 } from 'lucide-react';
import './SplashScreen.css';

export default function SplashScreen({ onComplete }) {
    const [fadeOut, setFadeOut] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => {
            setFadeOut(true);
            setTimeout(onComplete, 400);
        }, 1500);

        return () => clearTimeout(timer);
    }, [onComplete]);

    return (
        <div className={`splash-screen ${fadeOut ? 'fade-out' : ''}`}>
            <div className="splash-content">
                <div className="splash-icon">
                    <CheckCircle2 size={64} strokeWidth={1.5} />
                </div>
                <h1 className="splash-title">Task Reminder</h1>
                <p className="splash-subtitle">Stay organized, stay productive</p>
            </div>
            <div className="splash-loader">
                <div className="splash-loader-bar"></div>
            </div>
        </div>
    );
}
