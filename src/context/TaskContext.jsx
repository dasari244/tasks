import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import * as db from '../utils/db';
import {
    scheduleNotification,
    cancelNotification,
    rescheduleAllNotifications,
    requestNotificationPermission,
    getNotificationPermission,
    checkMissedNotifications
} from '../utils/notifications';

const TaskContext = createContext(null);

export function TaskProvider({ children }) {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [notificationPermission, setNotificationPermission] = useState('default');
    const [selectedTask, setSelectedTask] = useState(null);
    const [toast, setToast] = useState(null);

    // Load tasks on mount
    useEffect(() => {
        loadTasks();
        setNotificationPermission(getNotificationPermission());
    }, []);

    // Reschedule notifications when tasks change
    useEffect(() => {
        if (!loading && tasks.length > 0) {
            rescheduleAllNotifications(tasks);
            checkMissedNotifications(tasks);
        }
    }, [loading]);

    const loadTasks = async () => {
        try {
            setLoading(true);
            const allTasks = await db.getAllTasks();
            setTasks(allTasks);
            setError(null);
        } catch (err) {
            setError('Failed to load tasks');
            console.error('Error loading tasks:', err);
        } finally {
            setLoading(false);
        }
    };

    const addTask = useCallback(async (taskData) => {
        try {
            const newTask = await db.createTask(taskData);
            setTasks(prev => [...prev, newTask].sort((a, b) => {
                if (a.scheduledAt && b.scheduledAt) {
                    return new Date(a.scheduledAt) - new Date(b.scheduledAt);
                }
                return 0;
            }));

            // Schedule notification if there's a scheduled time
            if (newTask.scheduledAt) {
                scheduleNotification(newTask);
            }

            showToast('Task created successfully!', 'success');
            return newTask;
        } catch (err) {
            showToast('Failed to create task', 'error');
            throw err;
        }
    }, []);

    const updateTask = useCallback(async (id, updates) => {
        try {
            const updatedTask = await db.updateTask(id, updates);
            setTasks(prev => prev.map(t => t.id === id ? updatedTask : t).sort((a, b) => {
                if (a.scheduledAt && b.scheduledAt) {
                    return new Date(a.scheduledAt) - new Date(b.scheduledAt);
                }
                return 0;
            }));

            // Reschedule notification if time changed
            if (updates.scheduledAt !== undefined) {
                cancelNotification(id);
                if (updatedTask.scheduledAt && updatedTask.status === 'pending') {
                    scheduleNotification(updatedTask);
                }
            }

            showToast('Task updated successfully!', 'success');
            return updatedTask;
        } catch (err) {
            showToast('Failed to update task', 'error');
            throw err;
        }
    }, []);

    const deleteTask = useCallback(async (id) => {
        try {
            await db.deleteTask(id);
            setTasks(prev => prev.filter(t => t.id !== id));
            cancelNotification(id);
            showToast('Task deleted', 'success');
        } catch (err) {
            showToast('Failed to delete task', 'error');
            throw err;
        }
    }, []);

    const completeTask = useCallback(async (id) => {
        try {
            const updatedTask = await db.completeTask(id);
            setTasks(prev => prev.map(t => t.id === id ? updatedTask : t));
            cancelNotification(id);
            showToast('Task completed! 🎉', 'success');

            // Haptic feedback if available
            if (navigator.vibrate) {
                navigator.vibrate(50);
            }

            return updatedTask;
        } catch (err) {
            showToast('Failed to complete task', 'error');
            throw err;
        }
    }, []);

    const uncompleteTask = useCallback(async (id) => {
        try {
            const updatedTask = await db.uncompleteTask(id);
            setTasks(prev => prev.map(t => t.id === id ? updatedTask : t));

            // Reschedule notification if in future
            if (updatedTask.scheduledAt && new Date(updatedTask.scheduledAt) > new Date()) {
                scheduleNotification(updatedTask);
            }

            showToast('Task restored', 'success');
            return updatedTask;
        } catch (err) {
            showToast('Failed to restore task', 'error');
            throw err;
        }
    }, []);

    const requestNotifications = useCallback(async () => {
        const result = await requestNotificationPermission();
        setNotificationPermission(getNotificationPermission());

        if (result.granted) {
            showToast('Notifications enabled!', 'success');
            rescheduleAllNotifications(tasks);
        } else {
            showToast(result.reason || 'Notifications disabled', 'warning');
        }

        return result;
    }, [tasks]);

    const showToast = useCallback((message, type = 'info') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    }, []);

    // Categorize tasks
    const now = new Date();
    const upcomingTasks = tasks.filter(t =>
        t.status === 'pending' &&
        (!t.scheduledAt || new Date(t.scheduledAt) >= now)
    );
    const overdueTasks = tasks.filter(t =>
        t.status === 'pending' &&
        t.scheduledAt &&
        new Date(t.scheduledAt) < now
    );
    const completedTasks = tasks.filter(t => t.status === 'completed');

    const value = {
        tasks,
        upcomingTasks,
        overdueTasks,
        completedTasks,
        loading,
        error,
        notificationPermission,
        selectedTask,
        toast,
        setSelectedTask,
        addTask,
        updateTask,
        deleteTask,
        completeTask,
        uncompleteTask,
        requestNotifications,
        showToast,
        refreshTasks: loadTasks
    };

    return (
        <TaskContext.Provider value={value}>
            {children}
        </TaskContext.Provider>
    );
}

export function useTask() {
    const context = useContext(TaskContext);
    if (!context) {
        throw new Error('useTask must be used within a TaskProvider');
    }
    return context;
}
