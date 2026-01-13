import { getNotificationDelay } from './dateUtils';

// Store for scheduled notification timeouts
const scheduledNotifications = new Map();

/**
 * Check if notifications are supported
 */
export function isNotificationSupported() {
    return 'Notification' in window && 'serviceWorker' in navigator;
}

/**
 * Get current notification permission status
 */
export function getNotificationPermission() {
    if (!isNotificationSupported()) return 'unsupported';
    return Notification.permission;
}

/**
 * Request notification permission
 */
export async function requestNotificationPermission() {
    if (!isNotificationSupported()) {
        return { granted: false, reason: 'Notifications not supported' };
    }

    if (Notification.permission === 'granted') {
        return { granted: true };
    }

    if (Notification.permission === 'denied') {
        return { granted: false, reason: 'Permission denied. Please enable in browser settings.' };
    }

    try {
        const permission = await Notification.requestPermission();
        return {
            granted: permission === 'granted',
            reason: permission === 'denied' ? 'Permission denied' : undefined
        };
    } catch (error) {
        return { granted: false, reason: error.message };
    }
}

/**
 * Schedule a notification for a task
 */
export function scheduleNotification(task) {
    if (!isNotificationSupported() || Notification.permission !== 'granted') {
        console.log('Notifications not available');
        return null;
    }

    if (!task.scheduledAt) {
        console.log('No scheduled time for task');
        return null;
    }

    const delay = getNotificationDelay(task.scheduledAt);

    if (delay === null || delay <= 0) {
        console.log('Task time has already passed');
        return null;
    }

    // Cancel any existing notification for this task
    cancelNotification(task.id);

    // Schedule new notification
    const timeoutId = setTimeout(() => {
        showNotification(task);
        scheduledNotifications.delete(task.id);
    }, delay);

    scheduledNotifications.set(task.id, timeoutId);

    console.log(`Notification scheduled for ${task.title} in ${Math.round(delay / 1000)}s`);
    return task.id;
}

/**
 * Cancel a scheduled notification
 */
export function cancelNotification(taskId) {
    const timeoutId = scheduledNotifications.get(taskId);
    if (timeoutId) {
        clearTimeout(timeoutId);
        scheduledNotifications.delete(taskId);
        console.log(`Notification cancelled for task ${taskId}`);
    }
}

/**
 * Show a notification
 */
async function showNotification(task) {
    if (Notification.permission !== 'granted') return;

    const options = {
        body: task.description || 'Time for your task!',
        icon: '/pwa-192x192.png',
        badge: '/pwa-192x192.png',
        tag: task.id,
        renotify: true,
        requireInteraction: true,
        vibrate: [200, 100, 200],
        data: {
            taskId: task.id,
            url: window.location.origin
        },
        actions: [
            { action: 'complete', title: '✓ Complete' },
            { action: 'snooze', title: '⏰ 10 min' }
        ]
    };

    try {
        // Try to use service worker notification for better background support
        const registration = await navigator.serviceWorker.ready;
        await registration.showNotification(`📋 ${task.title}`, options);
    } catch (error) {
        // Fallback to regular notification
        new Notification(`📋 ${task.title}`, options);
    }
}

/**
 * Reschedule all pending notifications (called on app start)
 */
export function rescheduleAllNotifications(tasks) {
    // Clear all existing scheduled notifications
    scheduledNotifications.forEach((_, taskId) => {
        cancelNotification(taskId);
    });

    // Schedule notifications for pending tasks with future scheduled times
    const now = new Date();
    let scheduledCount = 0;

    tasks.forEach(task => {
        if (task.status === 'pending' && task.scheduledAt) {
            const scheduledDate = new Date(task.scheduledAt);
            if (scheduledDate > now) {
                scheduleNotification(task);
                scheduledCount++;
            }
        }
    });

    console.log(`Rescheduled ${scheduledCount} notifications`);
}

/**
 * Snooze a task notification (add 10 minutes)
 */
export function snoozeNotification(task, minutes = 10) {
    const newScheduledAt = new Date(Date.now() + minutes * 60 * 1000);
    return {
        ...task,
        scheduledAt: newScheduledAt.toISOString()
    };
}

/**
 * Check and trigger any missed notifications
 */
export function checkMissedNotifications(tasks) {
    const now = new Date();
    const fiveMinutesAgo = new Date(now.getTime() - 5 * 60 * 1000);

    const missedTasks = tasks.filter(task => {
        if (task.status !== 'pending' || !task.scheduledAt) return false;
        const scheduledAt = new Date(task.scheduledAt);
        return scheduledAt < now && scheduledAt > fiveMinutesAgo;
    });

    missedTasks.forEach(task => {
        showNotification({
            ...task,
            title: `[Missed] ${task.title}`
        });
    });

    return missedTasks.length;
}
