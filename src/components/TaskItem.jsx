import React, { useState, useRef } from 'react';
import { useTask } from '../context/TaskContext';
import { formatDate, formatTime, formatRelativeTime, isPast } from '../utils/dateUtils';
import {
    Check,
    Trash2,
    Clock,
    Calendar,
    Image as ImageIcon,
    AlertCircle,
    ChevronRight,
    Flag
} from 'lucide-react';
import './TaskItem.css';

const SWIPE_THRESHOLD = 80;

export default function TaskItem({ task, onClick }) {
    const { completeTask, uncompleteTask, deleteTask } = useTask();
    const [swipeX, setSwipeX] = useState(0);
    const [isSwiping, setIsSwiping] = useState(false);
    const startXRef = useRef(0);
    const currentXRef = useRef(0);

    const isOverdue = task.status === 'pending' && task.scheduledAt && isPast(task.scheduledAt);
    const isCompleted = task.status === 'completed';

    const handleTouchStart = (e) => {
        startXRef.current = e.touches[0].clientX;
        currentXRef.current = startXRef.current;
        setIsSwiping(true);
    };

    const handleTouchMove = (e) => {
        if (!isSwiping) return;
        currentXRef.current = e.touches[0].clientX;
        const diff = currentXRef.current - startXRef.current;
        // Limit swipe distance
        const limitedDiff = Math.max(-120, Math.min(120, diff));
        setSwipeX(limitedDiff);
    };

    const handleTouchEnd = async () => {
        setIsSwiping(false);

        if (swipeX > SWIPE_THRESHOLD) {
            // Swipe right - complete/uncomplete
            if (isCompleted) {
                await uncompleteTask(task.id);
            } else {
                await completeTask(task.id);
            }
        } else if (swipeX < -SWIPE_THRESHOLD) {
            // Swipe left - delete with confirmation
            if (window.confirm(`Delete "${task.title}"?`)) {
                await deleteTask(task.id);
            }
        }

        setSwipeX(0);
    };

    // Mouse events for desktop support
    const handleMouseDown = (e) => {
        startXRef.current = e.clientX;
        currentXRef.current = startXRef.current;
        setIsSwiping(true);
        e.preventDefault();
    };

    const handleMouseMove = (e) => {
        if (!isSwiping) return;
        currentXRef.current = e.clientX;
        const diff = currentXRef.current - startXRef.current;
        const limitedDiff = Math.max(-120, Math.min(120, diff));
        setSwipeX(limitedDiff);
    };

    const handleMouseUp = async () => {
        if (!isSwiping) return;
        setIsSwiping(false);

        if (swipeX > SWIPE_THRESHOLD) {
            if (isCompleted) {
                await uncompleteTask(task.id);
            } else {
                await completeTask(task.id);
            }
        } else if (swipeX < -SWIPE_THRESHOLD) {
            if (window.confirm(`Delete "${task.title}"?`)) {
                await deleteTask(task.id);
            }
        }

        setSwipeX(0);
    };

    const handleMouseLeave = () => {
        if (isSwiping) {
            setIsSwiping(false);
            setSwipeX(0);
        }
    };

    const getPriorityColor = () => {
        switch (task.priority) {
            case 'high': return 'var(--priority-high)';
            case 'medium': return 'var(--priority-medium)';
            case 'low': return 'var(--priority-low)';
            default: return 'var(--text-muted)';
        }
    };

    return (
        <div className="task-item-wrapper">
            {/* Swipe actions background */}
            <div className="swipe-actions">
                <div className={`swipe-action swipe-action-complete ${swipeX > SWIPE_THRESHOLD ? 'active' : ''}`}>
                    <Check size={24} />
                    <span>{isCompleted ? 'Restore' : 'Done'}</span>
                </div>
                <div className={`swipe-action swipe-action-delete ${swipeX < -SWIPE_THRESHOLD ? 'active' : ''}`}>
                    <Trash2 size={24} />
                    <span>Delete</span>
                </div>
            </div>

            {/* Task card */}
            <div
                className={`task-item ${isCompleted ? 'completed' : ''} ${isOverdue ? 'overdue' : ''} ${isSwiping ? 'swiping' : ''}`}
                style={{ transform: `translateX(${swipeX}px)` }}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseLeave}
                onClick={() => !isSwiping && swipeX === 0 && onClick?.(task)}
            >
                {/* Priority indicator */}
                <div className="task-priority" style={{ backgroundColor: getPriorityColor() }} />

                {/* Task content */}
                <div className="task-content">
                    <div className="task-header">
                        <h4 className="task-title">{task.title}</h4>
                        {isCompleted && (
                            <div className="task-completed-badge">
                                <Check size={14} />
                            </div>
                        )}
                    </div>

                    {task.description && (
                        <p className="task-description">{task.description}</p>
                    )}

                    <div className="task-meta">
                        {task.scheduledAt && (
                            <div className={`task-time ${isOverdue ? 'overdue' : ''}`}>
                                {isOverdue ? (
                                    <AlertCircle size={14} />
                                ) : (
                                    <Clock size={14} />
                                )}
                                <span>{formatDate(task.scheduledAt)}</span>
                                <span className="time-separator">•</span>
                                <span>{formatTime(task.scheduledAt)}</span>
                                {!isCompleted && (
                                    <span className="relative-time">
                                        ({formatRelativeTime(task.scheduledAt)})
                                    </span>
                                )}
                            </div>
                        )}

                        {task.priority && task.priority !== 'medium' && (
                            <div className="task-priority-badge" style={{ color: getPriorityColor() }}>
                                <Flag size={12} />
                                <span>{task.priority}</span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Thumbnail */}
                {task.imageData && (
                    <div className="task-thumbnail">
                        <img src={task.imageData} alt="" />
                    </div>
                )}

                <ChevronRight size={20} className="task-arrow" />
            </div>
        </div>
    );
}
