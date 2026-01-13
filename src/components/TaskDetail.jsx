import React from 'react';
import { useTask } from '../context/TaskContext';
import { formatDate, formatTime, isPast } from '../utils/dateUtils';
import {
    X,
    Calendar,
    Clock,
    Flag,
    Repeat,
    Edit3,
    Trash2,
    Check,
    RotateCcw,
    AlertCircle,
    Image as ImageIcon
} from 'lucide-react';
import './TaskDetail.css';

export default function TaskDetail({ task, onClose, onEdit, onImageClick }) {
    const { completeTask, uncompleteTask, deleteTask } = useTask();

    const isOverdue = task.status === 'pending' && task.scheduledAt && isPast(task.scheduledAt);
    const isCompleted = task.status === 'completed';

    const getPriorityLabel = () => {
        const colors = {
            low: 'var(--priority-low)',
            medium: 'var(--priority-medium)',
            high: 'var(--priority-high)'
        };
        return (
            <span className="detail-badge" style={{
                color: colors[task.priority],
                background: `${colors[task.priority]}20`
            }}>
                <Flag size={14} />
                {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)} Priority
            </span>
        );
    };

    const getRepeatLabel = () => {
        if (!task.repeat || task.repeat === 'none') return null;
        return (
            <span className="detail-badge">
                <Repeat size={14} />
                Repeats {task.repeat}
            </span>
        );
    };

    const handleComplete = async () => {
        await completeTask(task.id);
        onClose();
    };

    const handleUncomplete = async () => {
        await uncompleteTask(task.id);
        onClose();
    };

    const handleDelete = async (e) => {
        e.stopPropagation();
        e.preventDefault();

        try {
            await deleteTask(task.id);
            onClose();
        } catch (error) {
            console.error('Failed to delete task:', error);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content task-detail-modal" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>Task Details</h2>
                    <button className="btn btn-icon btn-ghost" onClick={onClose}>
                        <X size={24} />
                    </button>
                </div>

                <div className="modal-body">
                    {/* Status */}
                    {isCompleted && (
                        <div className="task-detail-status completed">
                            <Check size={18} />
                            Completed
                        </div>
                    )}
                    {isOverdue && (
                        <div className="task-detail-status overdue">
                            <AlertCircle size={18} />
                            Overdue
                        </div>
                    )}

                    {/* Title */}
                    <h3 className={`task-detail-title ${isCompleted ? 'completed' : ''}`}>
                        {task.title}
                    </h3>

                    {/* Description */}
                    {task.description && (
                        <p className="task-detail-description">{task.description}</p>
                    )}

                    {/* Meta info */}
                    <div className="task-detail-meta">
                        {task.scheduledAt && (
                            <div className={`task-detail-datetime ${isOverdue ? 'overdue' : ''}`}>
                                <div className="datetime-item">
                                    <Calendar size={18} />
                                    <span>{formatDate(task.scheduledAt)}</span>
                                </div>
                                <div className="datetime-item">
                                    <Clock size={18} />
                                    <span>{formatTime(task.scheduledAt)}</span>
                                </div>
                            </div>
                        )}

                        <div className="task-detail-badges">
                            {getPriorityLabel()}
                            {getRepeatLabel()}
                        </div>
                    </div>

                    {/* Image */}
                    {task.imageData && (
                        <div className="task-detail-image" onClick={() => onImageClick?.(task.imageData)}>
                            <img src={task.imageData} alt={task.imageName || 'Task attachment'} />
                            <div className="image-overlay">
                                <ImageIcon size={24} />
                                <span>Tap to view</span>
                            </div>
                        </div>
                    )}
                </div>

                <div className="modal-footer task-detail-actions">
                    <button type="button" className="btn btn-ghost btn-danger-text" onClick={handleDelete}>
                        <Trash2 size={18} />
                        Delete
                    </button>

                    <button type="button" className="btn btn-secondary" onClick={() => onEdit(task)}>
                        <Edit3 size={18} />
                        Edit
                    </button>

                    {isCompleted ? (
                        <button type="button" className="btn btn-secondary" onClick={handleUncomplete}>
                            <RotateCcw size={18} />
                            Restore
                        </button>
                    ) : (
                        <button type="button" className="btn btn-primary" onClick={handleComplete}>
                            <Check size={18} />
                            Complete
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
