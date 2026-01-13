import React from 'react';
import { useTask } from '../context/TaskContext';
import TaskItem from './TaskItem';
import { Clock, CheckCircle2, AlertTriangle, ClipboardList } from 'lucide-react';
import './TaskList.css';

export default function TaskList({ onTaskClick }) {
    const { upcomingTasks, overdueTasks, completedTasks, loading } = useTask();

    if (loading) {
        return (
            <div className="task-list-loading">
                <div className="loading-spinner"></div>
                <p>Loading tasks...</p>
            </div>
        );
    }

    const isEmpty = upcomingTasks.length === 0 && overdueTasks.length === 0 && completedTasks.length === 0;

    if (isEmpty) {
        return (
            <div className="empty-state">
                <div className="empty-state-icon">
                    <ClipboardList size={64} strokeWidth={1.5} />
                </div>
                <h3>No tasks yet</h3>
                <p>Tap the + button to create your first task</p>
            </div>
        );
    }

    return (
        <div className="task-list">
            {/* Overdue Section */}
            {overdueTasks.length > 0 && (
                <section className="task-section">
                    <div className="section-header overdue">
                        <AlertTriangle size={16} />
                        <h3>Overdue</h3>
                        <span className="count">{overdueTasks.length}</span>
                    </div>
                    <div className="task-section-content">
                        {overdueTasks.map(task => (
                            <TaskItem key={task.id} task={task} onClick={onTaskClick} />
                        ))}
                    </div>
                </section>
            )}

            {/* Upcoming Section */}
            {upcomingTasks.length > 0 && (
                <section className="task-section">
                    <div className="section-header upcoming">
                        <Clock size={16} />
                        <h3>Upcoming</h3>
                        <span className="count">{upcomingTasks.length}</span>
                    </div>
                    <div className="task-section-content">
                        {upcomingTasks.map(task => (
                            <TaskItem key={task.id} task={task} onClick={onTaskClick} />
                        ))}
                    </div>
                </section>
            )}

            {/* Completed Section */}
            {completedTasks.length > 0 && (
                <section className="task-section">
                    <div className="section-header completed">
                        <CheckCircle2 size={16} />
                        <h3>Completed</h3>
                        <span className="count">{completedTasks.length}</span>
                    </div>
                    <div className="task-section-content">
                        {completedTasks.map(task => (
                            <TaskItem key={task.id} task={task} onClick={onTaskClick} />
                        ))}
                    </div>
                </section>
            )}
        </div>
    );
}
