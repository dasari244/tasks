import React from 'react';
import { useTask } from '../context/TaskContext';
import { Bell, BellOff, Moon, Sun, Search } from 'lucide-react';
import './Header.css';

export default function Header({ onSearch }) {
    const { notificationPermission, requestNotifications, tasks } = useTask();
    const [isDark, setIsDark] = React.useState(
        document.documentElement.getAttribute('data-theme') === 'dark'
    );
    const [showSearch, setShowSearch] = React.useState(false);
    const [searchQuery, setSearchQuery] = React.useState('');

    const toggleTheme = () => {
        const newTheme = isDark ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        setIsDark(!isDark);
    };

    const handleNotificationClick = async () => {
        if (notificationPermission !== 'granted') {
            await requestNotifications();
        }
    };

    const pendingCount = tasks.filter(t => t.status === 'pending').length;

    return (
        <header className="app-header">
            <div className="header-content">
                <div className="header-left">
                    <h1 className="app-title">Tasks</h1>
                    {pendingCount > 0 && (
                        <span className="task-count">{pendingCount}</span>
                    )}
                </div>

                <div className="header-actions">
                    {/* Search */}
                    <button
                        className="btn btn-icon btn-ghost"
                        onClick={() => setShowSearch(!showSearch)}
                        title="Search tasks"
                    >
                        <Search size={22} />
                    </button>

                    {/* Notifications */}
                    <button
                        className={`btn btn-icon btn-ghost ${notificationPermission !== 'granted' ? 'warning' : ''}`}
                        onClick={handleNotificationClick}
                        title={notificationPermission === 'granted' ? 'Notifications enabled' : 'Enable notifications'}
                    >
                        {notificationPermission === 'granted' ? (
                            <Bell size={22} />
                        ) : (
                            <BellOff size={22} />
                        )}
                    </button>

                    {/* Theme toggle */}
                    <button
                        className="btn btn-icon btn-ghost"
                        onClick={toggleTheme}
                        title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                    >
                        {isDark ? <Sun size={22} /> : <Moon size={22} />}
                    </button>
                </div>
            </div>

            {/* Search bar */}
            {showSearch && (
                <div className="search-bar animate-slideDown">
                    <Search size={18} className="search-icon" />
                    <input
                        type="text"
                        placeholder="Search tasks..."
                        value={searchQuery}
                        onChange={(e) => {
                            setSearchQuery(e.target.value);
                            onSearch?.(e.target.value);
                        }}
                        autoFocus
                    />
                </div>
            )}

            {/* Notification permission banner */}
            {notificationPermission === 'default' && (
                <div className="notification-banner animate-slideDown">
                    <BellOff size={18} />
                    <span>Enable notifications to receive task reminders</span>
                    <button className="btn btn-primary btn-sm" onClick={handleNotificationClick}>
                        Enable
                    </button>
                </div>
            )}
        </header>
    );
}
