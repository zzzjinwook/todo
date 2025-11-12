import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

function SettingsPage() {
  const [apiKey, setApiKey] = useState(localStorage.getItem('geminiApiKey') || '');
  const navigate = useNavigate();

  const handleSave = () => {
    localStorage.setItem('geminiApiKey', apiKey);
    navigate('/');
  };

  return (
    <div className="bg-background-light dark:bg-background-dark min-h-screen font-display text-text-light">
      <div className="relative flex min-h-screen w-full flex-col p-6 pt-10">
        <header className="text-center mb-8">
          <h1 className="text-3xl font-black text-primary-content tracking-tight">⚙️ 설정</h1>
          <p className="text-subtle-light mt-2">Gemini API 키를 입력해주세요.</p>
        </header>
        <main className="flex-grow">
          <div className="space-y-4">
            <div className="relative">
              <span className="material-symbols-outlined absolute top-1/2 left-4 -translate-y-1/2 text-primary">key</span>
              <input
                type="password"
                className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-2xl text-text-light dark:text-text-dark focus:outline-0 focus:ring-2 focus:ring-primary/50 border-2 border-border-light dark:border-border-dark bg-card-light dark:bg-card-dark h-16 placeholder:text-subtle-light dark:placeholder:text-subtle-dark pl-12 pr-4 text-base font-medium"
                placeholder="API 키를 여기에 붙여넣으세요"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
              />
            </div>
            <button
              onClick={handleSave}
              className="flex min-w-[84px] w-full cursor-pointer items-center justify-center overflow-hidden rounded-2xl h-14 px-5 bg-primary text-primary-content text-lg font-bold leading-normal tracking-[-0.01em] shadow-cute hover:opacity-90 transition-opacity"
            >
              <span className="truncate">💾 저장</span>
            </button>
            <div className="text-center">
              <Link to="/" className="text-primary hover:underline">← 뒤로 가기</Link>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default SettingsPage;
