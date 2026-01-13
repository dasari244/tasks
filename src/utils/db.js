import { openDB } from 'idb';

const DB_NAME = 'TaskReminderDB';
const DB_VERSION = 1;
const TASKS_STORE = 'tasks';

/**
 * Initialize and get database connection
 */
async function getDB() {
    return openDB(DB_NAME, DB_VERSION, {
        upgrade(db) {
            // Create tasks store if it doesn't exist
            if (!db.objectStoreNames.contains(TASKS_STORE)) {
                const store = db.createObjectStore(TASKS_STORE, {
                    keyPath: 'id',
                    autoIncrement: false
                });
                // Create indexes for common queries
                store.createIndex('status', 'status');
                store.createIndex('scheduledAt', 'scheduledAt');
                store.createIndex('createdAt', 'createdAt');
                store.createIndex('priority', 'priority');
            }
        }
    });
}

/**
 * Generate a unique ID
 */
export function generateId() {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Get all tasks
 */
export async function getAllTasks() {
    const db = await getDB();
    const tasks = await db.getAll(TASKS_STORE);
    // Sort by scheduled date, then by created date
    return tasks.sort((a, b) => {
        if (a.scheduledAt && b.scheduledAt) {
            return new Date(a.scheduledAt) - new Date(b.scheduledAt);
        }
        if (a.scheduledAt) return -1;
        if (b.scheduledAt) return 1;
        return new Date(b.createdAt) - new Date(a.createdAt);
    });
}

/**
 * Get a single task by ID
 */
export async function getTask(id) {
    const db = await getDB();
    return db.get(TASKS_STORE, id);
}

/**
 * Create a new task
 */
export async function createTask(taskData) {
    const db = await getDB();
    const task = {
        id: generateId(),
        title: taskData.title,
        description: taskData.description || '',
        scheduledAt: taskData.scheduledAt || null,
        priority: taskData.priority || 'medium',
        status: 'pending',
        imageData: taskData.imageData || null,
        imageName: taskData.imageName || null,
        repeat: taskData.repeat || 'none',
        notificationId: null,
        completedAt: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    await db.add(TASKS_STORE, task);
    return task;
}

/**
 * Update an existing task
 */
export async function updateTask(id, updates) {
    const db = await getDB();
    const existingTask = await db.get(TASKS_STORE, id);
    if (!existingTask) {
        throw new Error('Task not found');
    }
    const updatedTask = {
        ...existingTask,
        ...updates,
        updatedAt: new Date().toISOString()
    };
    await db.put(TASKS_STORE, updatedTask);
    return updatedTask;
}

/**
 * Delete a task
 */
export async function deleteTask(id) {
    const db = await getDB();
    await db.delete(TASKS_STORE, id);
}

/**
 * Mark task as completed
 */
export async function completeTask(id) {
    return updateTask(id, {
        status: 'completed',
        completedAt: new Date().toISOString()
    });
}

/**
 * Mark task as pending (uncomplete)
 */
export async function uncompleteTask(id) {
    return updateTask(id, {
        status: 'pending',
        completedAt: null
    });
}

/**
 * Get tasks by status
 */
export async function getTasksByStatus(status) {
    const db = await getDB();
    const index = db.transaction(TASKS_STORE).store.index('status');
    return index.getAll(status);
}

/**
 * Get upcoming tasks (pending + scheduled in future)
 */
export async function getUpcomingTasks() {
    const tasks = await getAllTasks();
    const now = new Date();
    return tasks.filter(task =>
        task.status === 'pending' &&
        (!task.scheduledAt || new Date(task.scheduledAt) >= now)
    );
}

/**
 * Get overdue tasks (pending + scheduled in past)
 */
export async function getOverdueTasks() {
    const tasks = await getAllTasks();
    const now = new Date();
    return tasks.filter(task =>
        task.status === 'pending' &&
        task.scheduledAt &&
        new Date(task.scheduledAt) < now
    );
}

/**
 * Get completed tasks
 */
export async function getCompletedTasks() {
    const tasks = await getAllTasks();
    return tasks.filter(task => task.status === 'completed');
}

/**
 * Compress image before storage
 */
export async function compressImage(file, maxWidth = 800, quality = 0.8) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        const reader = new FileReader();

        reader.onload = (e) => {
            img.src = e.target.result;
        };

        img.onload = () => {
            const canvas = document.createElement('canvas');
            let width = img.width;
            let height = img.height;

            // Calculate new dimensions
            if (width > maxWidth) {
                height = (height * maxWidth) / width;
                width = maxWidth;
            }

            canvas.width = width;
            canvas.height = height;

            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, width, height);

            // Convert to base64
            const dataUrl = canvas.toDataURL('image/jpeg', quality);
            resolve(dataUrl);
        };

        img.onerror = reject;
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

/**
 * Clear all tasks (for testing/reset)
 */
export async function clearAllTasks() {
    const db = await getDB();
    await db.clear(TASKS_STORE);
}
