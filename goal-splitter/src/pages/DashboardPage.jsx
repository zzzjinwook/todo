import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';

function DashboardPage() {
  const [goals, setGoals] = useState(() => {
    try {
      const savedGoals = localStorage.getItem('goals');
      return savedGoals ? JSON.parse(savedGoals) : [];
    } catch (error) {
      console.error("Failed to parse goals from localStorage", error);
      return [];
    }
  });
  const navigate = useNavigate();

  useEffect(() => {
    // This effect ensures that if localStorage is updated elsewhere,
    // the component reflects those changes.
    const handleStorageChange = () => {
        const savedGoals = localStorage.getItem('goals');
        setGoals(savedGoals ? JSON.parse(savedGoals) : []);
    };

    window.addEventListener('storage', handleStorageChange);
    return () => {
        window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const calculateProgress = (tasks) => {
    if (!tasks || tasks.length === 0) return 0;
    const completedTasks = tasks.filter(task => task.completed).length;
    return Math.round((completedTasks / tasks.length) * 100);
  };

  const handleAddNewGoal = () => {
    const newGoal = {
      id: Date.now(),
      title: '새로운 목표',
      tasks: [],
    };
    const updatedGoals = [...goals, newGoal];
    setGoals(updatedGoals);
    localStorage.setItem('goals', JSON.stringify(updatedGoals));
    navigate(`/goal/${newGoal.id}`);
  };

  return (
    <div className="bg-background-light dark:bg-background-dark min-h-screen font-display text-text-light">
      <div className="relative flex min-h-screen w-full flex-col p-6 pt-10">
        <header className="text-center mb-8">
          <h1 className="text-3xl font-black text-primary-content tracking-tight">🎯 나의 목표들</h1>
          <p className="text-subtle-light mt-2">목표를 향한 진행 상황을 확인하세요!</p>
        </header>
        <main className="flex-grow">
          <div className="space-y-4">
            {goals.length > 0 ? (
              goals.map(goal => (
                <Link to={`/goal/${goal.id}`} key={goal.id} className="block rounded-2xl p-4 bg-secondary shadow-cute hover:opacity-90 transition-opacity">
                  <div className="flex justify-between items-center mb-2">
                    <h2 className="font-bold text-primary-content text-lg">{goal.title}</h2>
                    <span className="text-sm font-bold text-primary">{calculateProgress(goal.tasks)}%</span>
                  </div>
                  <div className="w-full bg-border-light rounded-full h-2.5">
                    <div className="bg-primary h-2.5 rounded-full" style={{ width: `${calculateProgress(goal.tasks)}%` }}></div>
                  </div>
                </Link>
              ))
            ) : (
              <div className="text-center text-subtle-light py-10">
                <p>아직 추가된 목표가 없어요.</p>
                <p>첫 번째 목표를 추가해보세요!</p>
              </div>
            )}
          </div>
          <div className="mt-8">
            <button
              onClick={handleAddNewGoal}
              className="flex min-w-[84px] w-full cursor-pointer items-center justify-center overflow-hidden rounded-2xl h-14 px-5 bg-primary text-primary-content text-lg font-bold leading-normal tracking-[-0.01em] shadow-cute hover:opacity-90 transition-opacity"
            >
              <span className="truncate">✨ 새 목표 추가</span>
            </button>
          </div>
        </main>
      </div>
    </div>
  );
}

export default DashboardPage;
