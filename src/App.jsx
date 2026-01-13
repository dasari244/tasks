import React, { useState, useEffect } from 'react';
import { TaskProvider, useTask } from './context/TaskContext';
import SplashScreen from './components/SplashScreen';
import Header from './components/Header';
import TaskList from './components/TaskList';
import TaskForm from './components/TaskForm';
import TaskDetail from './components/TaskDetail';
import ImagePreview from './components/ImagePreview';
import Toast from './components/Toast';
import { Plus } from 'lucide-react';
import './components/Header.css';
import './components/Toast.css';

function AppContent() {
    const { toast, tasks, setSelectedTask, selectedTask } = useTask();
    const [showSplash, setShowSplash] = useState(true);
    const [showTaskForm, setShowTaskForm] = useState(false);
    const [editingTask, setEditingTask] = useState(null);
    const [previewImage, setPreviewImage] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');

    const handleTaskClick = (task) => {
        setSelectedTask(task);
    };

    const handleEditTask = (taskToEdit) => {
        // Use passed task or fallback to selectedTask
        const task = taskToEdit || selectedTask;
        if (task) {
            setEditingTask(task);
            setSelectedTask(null);
            setShowTaskForm(true);
        }
    };

    const handleCloseDetail = () => {
        setSelectedTask(null);
    };

    const handleCloseForm = () => {
        setShowTaskForm(false);
        setEditingTask(null);
    };

    const handleNewTask = () => {
        setEditingTask(null);
        setShowTaskForm(true);
    };

    // Filter tasks based on search
    const filteredTasks = searchQuery
        ? tasks.filter(t =>
            t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            t.description?.toLowerCase().includes(searchQuery.toLowerCase())
        )
        : tasks;

    if (showSplash) {
        return <SplashScreen onComplete={() => setShowSplash(false)} />;
    }

    return (
        <div className="app">
            <Header onSearch={setSearchQuery} />

            <main className="app-main">
                <TaskList
                    tasks={filteredTasks}
                    onTaskClick={handleTaskClick}
                />
            </main>

            {/* Floating Action Button */}
            <button
                className="btn btn-primary btn-fab"
                onClick={handleNewTask}
                aria-label="Add new task"
            >
                <Plus size={28} />
            </button>

            {/* Task Form Modal */}
            {showTaskForm && (
                <TaskForm
                    task={editingTask}
                    onClose={handleCloseForm}
                />
            )}

            {/* Task Detail Modal */}
            {selectedTask && (
                <TaskDetail
                    task={selectedTask}
                    onClose={handleCloseDetail}
                    onEdit={handleEditTask}
                    onImageClick={setPreviewImage}
                />
            )}

            {/* Image Preview Modal */}
            {previewImage && (
                <ImagePreview
                    imageUrl={previewImage}
                    onClose={() => setPreviewImage(null)}
                />
            )}

            {/* Toast Notifications */}
            {toast && (
                <Toast message={toast.message} type={toast.type} />
            )}
        </div>
    );
}

export default function App() {
    return (
        <TaskProvider>
            <AppContent />
        </TaskProvider>
    );
}
