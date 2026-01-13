import React, { useState, useRef, useEffect } from 'react';
import { useTask } from '../context/TaskContext';
import { getSmartSchedule, getMinDate, toDateInputValue, toTimeInputValue } from '../utils/dateUtils';
import { parseDateTimeFromText } from '../utils/timeParser';
import { compressImage } from '../utils/db';
import {
    X,
    Calendar,
    Clock,
    Image as ImageIcon,
    Camera,
    Flag,
    Repeat,
    Trash2,
    AlertCircle,
    Sparkles
} from 'lucide-react';
import './TaskForm.css';

export default function TaskForm({ task, onClose }) {
    const { addTask, updateTask, deleteTask } = useTask();
    const [title, setTitle] = useState(task?.title || '');
    const [description, setDescription] = useState(task?.description || '');
    const [date, setDate] = useState(task?.scheduledAt ? toDateInputValue(task.scheduledAt) : '');
    const [time, setTime] = useState(task?.scheduledAt ? toTimeInputValue(task.scheduledAt) : '');
    const [priority, setPriority] = useState(task?.priority || 'medium');
    const [repeat, setRepeat] = useState(task?.repeat || 'none');
    const [imageData, setImageData] = useState(task?.imageData || null);
    const [imageName, setImageName] = useState(task?.imageName || null);
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [autoDetected, setAutoDetected] = useState(false);

    const fileInputRef = useRef(null);
    const titleInputRef = useRef(null);

    const isEditing = !!task;

    useEffect(() => {
        // Focus title input on mount
        setTimeout(() => titleInputRef.current?.focus(), 100);
    }, []);

    // Auto-parse time from title or description
    const handleTextChange = (text, isTitle = false) => {
        if (isTitle) {
            setTitle(text);
        } else {
            setDescription(text);
        }

        // Only auto-detect if time is not manually set
        if (!time) {
            const parsed = parseDateTimeFromText(text);
            if (parsed.time) {
                setTime(parsed.time);
                setAutoDetected(true);
                // If no date is set, we'll use smart scheduling (today or tomorrow)
            }
            if (parsed.date && !date) {
                setDate(parsed.date);
            }
        }
    };

    const handleImageSelect = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Check file size (max 10MB)
        if (file.size > 10 * 1024 * 1024) {
            setError('Image too large. Max 10MB allowed.');
            return;
        }

        try {
            const compressed = await compressImage(file);
            setImageData(compressed);
            setImageName(file.name);
            setError('');
        } catch (err) {
            setError('Failed to process image');
        }
    };

    const removeImage = () => {
        setImageData(null);
        setImageName(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const validateForm = () => {
        if (!title.trim()) {
            setError('Task title is required');
            return false;
        }

        // Allow saving tasks with any time (removed past time validation)
        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) return;

        setIsSubmitting(true);
        setError('');

        try {
            const scheduledAt = getSmartSchedule(date, time);

            const taskData = {
                title: title.trim(),
                description: description.trim(),
                scheduledAt: scheduledAt?.toISOString() || null,
                priority,
                repeat,
                imageData,
                imageName
            };

            if (isEditing) {
                await updateTask(task.id, taskData);
            } else {
                await addTask(taskData);
            }

            onClose();
        } catch (err) {
            setError('Failed to save task. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async (e) => {
        e.stopPropagation();
        e.preventDefault();

        try {
            await deleteTask(task.id);
            onClose();
        } catch (error) {
            console.error('Failed to delete task:', error);
            setError('Failed to delete task');
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content task-form-modal" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>{isEditing ? 'Edit Task' : 'New Task'}</h2>
                    <button className="btn btn-icon btn-ghost" onClick={onClose}>
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="modal-body">
                        {error && (
                            <div className="form-error">
                                <AlertCircle size={16} />
                                <span>{error}</span>
                            </div>
                        )}

                        {/* Title */}
                        <div className="form-group">
                            <label htmlFor="title">Task Title *</label>
                            <input
                                ref={titleInputRef}
                                id="title"
                                type="text"
                                value={title}
                                onChange={(e) => handleTextChange(e.target.value, true)}
                                placeholder="What needs to be done? e.g. Meeting at 5pm"
                                maxLength={200}
                            />
                        </div>

                        {/* Description */}
                        <div className="form-group">
                            <label htmlFor="description">Description</label>
                            <textarea
                                id="description"
                                value={description}
                                onChange={(e) => handleTextChange(e.target.value, false)}
                                placeholder="Add more details... You can type time like 'at 5:30 PM'"
                                rows={3}
                                maxLength={1000}
                            />
                            {autoDetected && (
                                <div className="form-hint success">
                                    <Sparkles size={14} />
                                    Time auto-detected from your text!
                                </div>
                            )}
                        </div>

                        {/* Date & Time */}
                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="date">
                                    <Calendar size={16} />
                                    Date
                                </label>
                                <input
                                    id="date"
                                    type="date"
                                    value={date}
                                    onChange={(e) => setDate(e.target.value)}
                                    min={getMinDate()}
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="time">
                                    <Clock size={16} />
                                    Time
                                </label>
                                <input
                                    id="time"
                                    type="time"
                                    value={time}
                                    onChange={(e) => setTime(e.target.value)}
                                />
                            </div>
                        </div>

                        {/* Smart date hint */}
                        {(time && !date) && (
                            <div className="form-hint success">
                                ✓ Will be scheduled for <strong>Today</strong> at {time}
                            </div>
                        )}
                        {(date && !time) && (
                            <div className="form-hint">
                                Will be scheduled at 9:00 AM
                            </div>
                        )}

                        {/* Priority */}
                        <div className="form-group">
                            <label>
                                <Flag size={16} />
                                Priority
                            </label>
                            <div className="priority-selector">
                                {['low', 'medium', 'high'].map((p) => (
                                    <button
                                        key={p}
                                        type="button"
                                        className={`priority-option ${priority === p ? 'selected' : ''} priority-${p}`}
                                        onClick={() => setPriority(p)}
                                    >
                                        {p.charAt(0).toUpperCase() + p.slice(1)}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Repeat */}
                        <div className="form-group">
                            <label htmlFor="repeat">
                                <Repeat size={16} />
                                Repeat
                            </label>
                            <select
                                id="repeat"
                                value={repeat}
                                onChange={(e) => setRepeat(e.target.value)}
                            >
                                <option value="none">Don't repeat</option>
                                <option value="daily">Daily</option>
                                <option value="weekly">Weekly</option>
                                <option value="monthly">Monthly</option>
                            </select>
                        </div>

                        {/* Image */}
                        <div className="form-group">
                            <label>
                                <ImageIcon size={16} />
                                Attachment
                            </label>

                            {imageData ? (
                                <div className="image-preview">
                                    <img src={imageData} alt={imageName} />
                                    <button
                                        type="button"
                                        className="btn btn-icon btn-danger image-remove"
                                        onClick={removeImage}
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                    <span className="image-name">{imageName}</span>
                                </div>
                            ) : (
                                <div className="image-upload-buttons">
                                    <button
                                        type="button"
                                        className="btn btn-secondary"
                                        onClick={() => fileInputRef.current?.click()}
                                    >
                                        <ImageIcon size={18} />
                                        Choose Image
                                    </button>
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept="image/*"
                                        onChange={handleImageSelect}
                                        hidden
                                    />
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="modal-footer">
                        {isEditing && (
                            <button
                                type="button"
                                className="btn btn-danger"
                                onClick={handleDelete}
                            >
                                <Trash2 size={18} />
                                Delete
                            </button>
                        )}
                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? 'Saving...' : (isEditing ? 'Save Changes' : 'Create Task')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
