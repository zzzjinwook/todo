import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { splitGoal as splitGoalAPI } from '../api/gemini';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

function SortableItem({ task, handleToggleComplete, handleStartEditing, handleDeleteTask }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} className="flex items-start gap-4 rounded-2xl p-4 bg-secondary">
      <input
        type="checkbox"
        checked={task.completed}
        onChange={() => handleToggleComplete(task.id)}
        className="form-checkbox size-6 shrink-0 rounded-full text-primary bg-card-light border-2 border-border-light focus:ring-primary/50 focus:ring-offset-0 focus:ring-2 mt-0.5"
      />
      <div className="flex-1">
        <p className="font-bold text-primary-content leading-tight">{task.text}</p>
        <p className="text-subtle-light text-sm mt-1">{task.week}</p>
      </div>
      <div className="flex items-center gap-2 text-primary-content/50">
        <button onClick={() => handleStartEditing(task)} className="p-1"><span className="material-symbols-outlined icon-sm">edit</span></button>
        <button onClick={() => handleDeleteTask(task.id)} className="p-1"><span className="material-symbols-outlined icon-sm">delete</span></button>
        <button {...listeners} className="p-1 cursor-grab"><span className="material-symbols-outlined icon-sm">drag_indicator</span></button>
      </div>
    </div>
  );
}


function GoalPage() {
  const { goalId } = useParams();
  const [goals, setGoals] = useState([]);
  const [currentGoal, setCurrentGoal] = useState(null);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editingTaskText, setEditingTaskText] = useState('');

  useEffect(() => {
    const savedGoals = localStorage.getItem('goals');
    if (savedGoals) {
      const parsedGoals = JSON.parse(savedGoals);
      setGoals(parsedGoals);
      const goal = parsedGoals.find(g => g.id === parseInt(goalId));
      setCurrentGoal(goal);
    }
  }, [goalId]);

  useEffect(() => {
    if (currentGoal) {
      const updatedGoals = goals.map(g => g.id === currentGoal.id ? currentGoal : g);
      localStorage.setItem('goals', JSON.stringify(updatedGoals));
    }
  }, [currentGoal, goals]);

  const updateCurrentGoal = (updatedPart) => {
    setCurrentGoal(prev => ({ ...prev, ...updatedPart }));
  };

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleSplitGoal = async () => {
    if (!currentGoal) return;
    setIsLoading(true);
    setError(null);
    try {
      const apiKey = localStorage.getItem('geminiApiKey');
      if (!apiKey) {
        throw new Error('API 키가 설정되지 않았습니다. 설정 페이지로 이동하여 키를 입력해주세요.');
      }
      const newTasks = await splitGoalAPI(currentGoal.title, apiKey);
      updateCurrentGoal({ tasks: newTasks });
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleComplete = (taskId) => {
    const newTasks = currentGoal.tasks.map(task =>
      task.id === taskId ? { ...task, completed: !task.completed } : task
    );
    updateCurrentGoal({ tasks: newTasks });
  };

  const handleDeleteTask = (taskId) => {
    const newTasks = currentGoal.tasks.filter(task => task.id !== taskId);
    updateCurrentGoal({ tasks: newTasks });
  };

  const handleStartEditing = (task) => {
    setEditingTaskId(task.id);
    setEditingTaskText(task.text);
  };

  const handleCancelEditing = () => {
    setEditingTaskId(null);
    setEditingTaskText('');
  };

  const handleUpdateTask = (e) => {
    e.preventDefault();
    const newTasks = currentGoal.tasks.map(task =>
      task.id === editingTaskId ? { ...task, text: editingTaskText } : task
    );
    updateCurrentGoal({ tasks: newTasks });
    handleCancelEditing();
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (active.id !== over.id) {
      const oldIndex = currentGoal.tasks.findIndex((item) => item.id === active.id);
      const newIndex = currentGoal.tasks.findIndex((item) => item.id === over.id);
      const newTasks = arrayMove(currentGoal.tasks, oldIndex, newIndex);
      updateCurrentGoal({ tasks: newTasks });
    }
  };

  if (!currentGoal) {
    return (
      <div className="bg-background-light dark:bg-background-dark min-h-screen flex items-center justify-center font-display text-text-light">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-primary-content">목표를 찾을 수 없습니다.</h2>
          <Link to="/" className="text-primary hover:underline mt-4 inline-block">← 대시보드로 돌아가기</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-background-light dark:bg-background-dark min-h-screen font-display text-text-light">
      <div className="relative flex min-h-screen w-full flex-col p-6 pt-10">
        <header className="text-center mb-8">
          <Link to="/" className="text-primary hover:underline absolute top-6 left-6">← 모든 목표</Link>
          <h1 className="text-3xl font-black text-primary-content tracking-tight">🎯 목표 쪼개기</h1>
          <p className="text-subtle-light mt-2">큰 목표를 작은 습관으로 나눠보세요!</p>
        </header>
        <main className="flex-grow">
          <div className="space-y-4">
            <div className="relative">
              <span className="material-symbols-outlined absolute top-1/2 left-4 -translate-y-1/2 text-primary">edit</span>
              <input
                className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-2xl text-text-light dark:text-text-dark focus:outline-0 focus:ring-2 focus:ring-primary/50 border-2 border-border-light dark:border-border-dark bg-card-light dark:bg-card-dark h-16 placeholder:text-subtle-light dark:placeholder:text-subtle-dark pl-12 pr-4 text-base font-medium"
                placeholder="예: 영어 공부하기"
                value={currentGoal.title}
                onChange={(e) => updateCurrentGoal({ title: e.target.value })}
                disabled={isLoading}
              />
            </div>
            <button
              onClick={handleSplitGoal}
              className="flex min-w-[84px] w-full cursor-pointer items-center justify-center overflow-hidden rounded-2xl h-14 px-5 bg-primary text-primary-content text-lg font-bold leading-normal tracking-[-0.01em] shadow-cute hover:opacity-90 transition-opacity disabled:opacity-50"
              disabled={isLoading}
            >
              <span className="truncate">{isLoading ? '쪼개는 중...' : '✨ 목표 쪼개기'}</span>
            </button>
            {error && <p className="text-red-500 text-center mt-2">{error}</p>}
          </div>
          <div className="pt-10 pb-8">
            <div className="flex items-center gap-3 mb-5">
              <h2 className="text-2xl font-bold text-primary-content">실천 계획</h2>
              <span className="text-xl">💪</span>
            </div>
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={currentGoal.tasks || []}
                strategy={verticalListSortingStrategy}
              >
                <div className="space-y-3">
                  {(currentGoal.tasks || []).map(task => (
                    editingTaskId === task.id ? (
                      <div key={task.id} className="flex items-start gap-4 rounded-2xl p-4 bg-secondary">
                        <input
                          type="checkbox"
                          checked={task.completed}
                          className="form-checkbox size-6 shrink-0 rounded-full text-primary bg-card-light border-2 border-border-light focus:ring-primary/50 focus:ring-offset-0 focus:ring-2 mt-0.5"
                        />
                        <div className="flex-1">
                            <form onSubmit={handleUpdateTask}>
                              <input
                                type="text"
                                value={editingTaskText}
                                onChange={(e) => setEditingTaskText(e.target.value)}
                                className="w-full bg-transparent border-b-2 border-primary-content/50 focus:outline-none"
                                autoFocus
                              />
                            </form>
                          <p className="text-subtle-light text-sm mt-1">{task.week}</p>
                        </div>
                        <div className="flex items-center gap-2 text-primary-content/50">
                            <>
                              <button onClick={handleUpdateTask} className="p-1"><span className="material-symbols-outlined icon-sm">check</span></button>
                              <button onClick={handleCancelEditing} className="p-1"><span className="material-symbols-outlined icon-sm">close</span></button>
                            </>
                        </div>
                      </div>
                    ) : (
                      <SortableItem
                        key={task.id}
                        task={task}
                        handleToggleComplete={handleToggleComplete}
                        handleStartEditing={handleStartEditing}
                        handleDeleteTask={handleDeleteTask}
                      />
                    )
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          </div>
        </main>
      </div>
    </div>
  );
}

export default GoalPage;
