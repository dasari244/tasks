// Date and Time Utility Functions

/**
 * Format a date object to a readable string
 */
export function formatDate(date) {
    if (!date) return '';
    const d = new Date(date);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const isToday = d.toDateString() === today.toDateString();
    const isTomorrow = d.toDateString() === tomorrow.toDateString();

    if (isToday) return 'Today';
    if (isTomorrow) return 'Tomorrow';

    const options = { weekday: 'short', month: 'short', day: 'numeric' };
    return d.toLocaleDateString('en-US', options);
}

/**
 * Format time to 12-hour format
 */
export function formatTime(date) {
    if (!date) return '';
    const d = new Date(date);
    return d.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
    });
}

/**
 * Format relative time (e.g., "in 5 minutes", "2 hours ago")
 */
export function formatRelativeTime(date) {
    if (!date) return '';
    const d = new Date(date);
    const now = new Date();
    const diff = d.getTime() - now.getTime();
    const absDiff = Math.abs(diff);

    const minutes = Math.floor(absDiff / (1000 * 60));
    const hours = Math.floor(absDiff / (1000 * 60 * 60));
    const days = Math.floor(absDiff / (1000 * 60 * 60 * 24));

    const isPast = diff < 0;

    if (minutes < 1) {
        return 'Just now';
    } else if (minutes < 60) {
        return isPast ? `${minutes}m ago` : `in ${minutes}m`;
    } else if (hours < 24) {
        return isPast ? `${hours}h ago` : `in ${hours}h`;
    } else if (days < 7) {
        return isPast ? `${days}d ago` : `in ${days}d`;
    } else {
        return formatDate(d);
    }
}

/**
 * Smart schedule logic
 * - Only time provided: ALWAYS use today's date
 * - Only date provided: default to 9:00 AM
 * - Both provided: use exact values
 */
export function getSmartSchedule(dateInput, timeInput) {
    const now = new Date();

    // No date or time - return null
    if (!dateInput && !timeInput) {
        return null;
    }

    // Only time provided - ALWAYS use today
    if (timeInput && !dateInput) {
        const [hours, minutes] = timeInput.split(':').map(Number);
        const scheduled = new Date(now);
        scheduled.setHours(hours, minutes, 0, 0);
        // Always use today's date (user requested)
        return scheduled;
    }

    // Only date provided - default to 9:00 AM
    if (dateInput && !timeInput) {
        const scheduled = new Date(dateInput);
        scheduled.setHours(9, 0, 0, 0);
        return scheduled;
    }

    // Both date and time provided
    const [hours, minutes] = timeInput.split(':').map(Number);
    const scheduled = new Date(dateInput);
    scheduled.setHours(hours, minutes, 0, 0);
    return scheduled;
}

/**
 * Check if a date is in the past
 */
export function isPast(date) {
    if (!date) return false;
    return new Date(date) < new Date();
}

/**
 * Check if a date is today
 */
export function isToday(date) {
    if (!date) return false;
    const d = new Date(date);
    const today = new Date();
    return d.toDateString() === today.toDateString();
}

/**
 * Get date string in YYYY-MM-DD format for input[type="date"]
 */
export function toDateInputValue(date) {
    if (!date) return '';
    const d = new Date(date);
    return d.toISOString().split('T')[0];
}

/**
 * Get time string in HH:MM format for input[type="time"]
 */
export function toTimeInputValue(date) {
    if (!date) return '';
    const d = new Date(date);
    return d.toTimeString().slice(0, 5);
}

/**
 * Get the minimum date (today) for date picker
 */
export function getMinDate() {
    return toDateInputValue(new Date());
}

/**
 * Calculate delay in milliseconds until scheduled time
 */
export function getNotificationDelay(scheduledDate) {
    if (!scheduledDate) return null;
    const scheduled = new Date(scheduledDate);
    const now = new Date();
    const delay = scheduled.getTime() - now.getTime();
    return delay > 0 ? delay : null;
}
