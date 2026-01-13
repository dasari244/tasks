// Service Worker for Task Reminder PWA
// Handles background notifications and caching

const CACHE_NAME = 'task-reminder-v1';
const STATIC_ASSETS = [
    '/',
    '/index.html',
    '/src/main.jsx',
    '/src/App.jsx',
    '/src/index.css'
];

// Install event - cache static assets
self.addEventListener('install', (event) => {
    console.log('Service Worker installing...');
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            return cache.addAll(STATIC_ASSETS).catch(err => {
                console.log('Cache add failed:', err);
            });
        })
    );
    self.skipWaiting();
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
    console.log('Service Worker activating...');
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames
                    .filter((name) => name !== CACHE_NAME)
                    .map((name) => caches.delete(name))
            );
        })
    );
    self.clients.claim();
});

// Fetch event - serve from cache, fallback to network
self.addEventListener('fetch', (event) => {
    // Skip non-GET requests
    if (event.request.method !== 'GET') return;

    event.respondWith(
        caches.match(event.request).then((response) => {
            // Return cached response if available
            if (response) {
                return response;
            }

            // Otherwise fetch from network
            return fetch(event.request).then((response) => {
                // Don't cache non-successful responses
                if (!response || response.status !== 200 || response.type !== 'basic') {
                    return response;
                }

                // Clone the response for caching
                const responseToCache = response.clone();
                caches.open(CACHE_NAME).then((cache) => {
                    cache.put(event.request, responseToCache);
                });

                return response;
            });
        })
    );
});

// Push event - handle push notifications
self.addEventListener('push', (event) => {
    console.log('Push received:', event);

    let data = {
        title: 'Task Reminder',
        body: 'You have a task reminder!',
        icon: '/pwa-192x192.png',
        badge: '/pwa-192x192.png'
    };

    if (event.data) {
        try {
            data = event.data.json();
        } catch (e) {
            data.body = event.data.text();
        }
    }

    const options = {
        body: data.body,
        icon: data.icon || '/pwa-192x192.png',
        badge: data.badge || '/pwa-192x192.png',
        vibrate: [200, 100, 200],
        tag: data.tag || 'task-reminder',
        renotify: true,
        requireInteraction: true,
        data: data.data || {}
    };

    event.waitUntil(
        self.registration.showNotification(data.title, options)
    );
});

// Notification click event
self.addEventListener('notificationclick', (event) => {
    console.log('Notification clicked:', event);
    event.notification.close();

    const action = event.action;
    const taskId = event.notification.data?.taskId;

    if (action === 'complete') {
        // Handle complete action
        console.log('Complete action clicked for task:', taskId);
        // The app will handle this when it opens
    } else if (action === 'snooze') {
        // Handle snooze action - show notification again in 10 minutes
        console.log('Snooze action clicked for task:', taskId);
        setTimeout(() => {
            self.registration.showNotification(event.notification.title, {
                ...event.notification,
                body: '[Snoozed] ' + event.notification.body
            });
        }, 10 * 60 * 1000);
    }

    // Open or focus the app
    event.waitUntil(
        clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
            // If a window is already open, focus it
            for (const client of clientList) {
                if (client.url.includes(self.location.origin) && 'focus' in client) {
                    return client.focus();
                }
            }
            // Otherwise open a new window
            if (clients.openWindow) {
                const url = event.notification.data?.url || '/';
                return clients.openWindow(url);
            }
        })
    );
});

// Message event - handle messages from the app
self.addEventListener('message', (event) => {
    console.log('Message received:', event.data);

    if (event.data.type === 'SCHEDULE_NOTIFICATION') {
        const { task, delay } = event.data;

        // Schedule the notification using setTimeout
        setTimeout(() => {
            self.registration.showNotification(`📋 ${task.title}`, {
                body: task.description || 'Time for your task!',
                icon: '/pwa-192x192.png',
                badge: '/pwa-192x192.png',
                tag: task.id,
                renotify: true,
                requireInteraction: true,
                vibrate: [200, 100, 200],
                data: { taskId: task.id, url: '/' },
                actions: [
                    { action: 'complete', title: '✓ Complete' },
                    { action: 'snooze', title: '⏰ 10 min' }
                ]
            });
        }, delay);
    }

    if (event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }
});

// Periodic background sync (for recurring notifications)
self.addEventListener('periodicsync', (event) => {
    if (event.tag === 'check-tasks') {
        event.waitUntil(checkAndNotifyTasks());
    }
});

async function checkAndNotifyTasks() {
    // This would check IndexedDB for due tasks
    // For now, this is handled by the main app
    console.log('Periodic sync: checking tasks...');
}
