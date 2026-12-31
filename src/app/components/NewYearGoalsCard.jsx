'use client';

import { useEffect, useState } from 'react';

const STORAGE_KEY = 'loststreet_new_year_2027_goals';
const GOALS = [
  { id: 'guess-100-places', label: 'Guess 100 places' },
  { id: 'reach-level-10', label: 'Reach level 10' },
];
const START_DATE = new Date(2026, 11, 31).getTime();
const END_DATE = new Date(2028, 0, 1).getTime();

export default function NewYearGoalsCard() {
  const [visible, setVisible] = useState(false);
  const [selectedGoals, setSelectedGoals] = useState([]);
  const [saveError, setSaveError] = useState(false);

  useEffect(() => {
    const updateVisibility = () => {
      const now = Date.now();
      setVisible(now >= START_DATE && now < END_DATE);
    };
    const loadGoals = () => {
      try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
        setSelectedGoals(Array.isArray(saved) ? saved.filter((id) => GOALS.some((goal) => goal.id === id)) : []);
        setSaveError(false);
      } catch (error) {
        console.warn('Could not load saved 2027 goals:', error);
        setSaveError(true);
      }
    };

    updateVisibility();
    loadGoals();
    const timer = setInterval(updateVisibility, 60000);
    window.addEventListener('storage', loadGoals);
    return () => {
      clearInterval(timer);
      window.removeEventListener('storage', loadGoals);
    };
  }, []);

  const toggleGoal = (goalId) => {
    const nextGoals = selectedGoals.includes(goalId)
      ? selectedGoals.filter((id) => id !== goalId)
      : [...selectedGoals, goalId];

    setSelectedGoals(nextGoals);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextGoals));
      setSaveError(false);
    } catch (error) {
      console.warn('Could not save 2027 goals:', error);
      setSaveError(true);
    }
  };

  if (!visible) return null;

  return (
    <section
      aria-labelledby="new-year-goals-title"
      style={{
        width: 'min(620px, calc(100% - 32px))',
        margin: '24px auto',
        padding: '20px',
        border: '1px solid rgba(255, 201, 40, 0.35)',
        borderRadius: '18px',
        background: 'linear-gradient(145deg, #102b45, #0b1a2e)',
        color: '#f8fafc',
        boxShadow: '0 12px 30px rgba(3, 15, 30, 0.2)',
      }}
    >
      <h2 id="new-year-goals-title" style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800 }}>
        My goal for 2027
      </h2>
      <p style={{ margin: '6px 0 14px', color: '#cbd5e1', fontSize: '0.9rem' }}>
        Choose a goal to keep in view. Your choices are saved in this browser.
      </p>
      <div style={{ display: 'grid', gap: '8px' }}>
        {GOALS.map((goal) => (
          <label
            key={goal.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              minHeight: '48px',
              padding: '8px 12px',
              borderRadius: '12px',
              border: '1px solid rgba(255,255,255,0.12)',
              background: selectedGoals.includes(goal.id) ? 'rgba(255,201,40,0.12)' : 'rgba(255,255,255,0.04)',
              cursor: 'pointer',
              fontWeight: 700,
            }}
          >
            <input
              type="checkbox"
              checked={selectedGoals.includes(goal.id)}
              onChange={() => toggleGoal(goal.id)}
              style={{ width: '20px', height: '20px', accentColor: '#ffc928' }}
            />
            {goal.label}
          </label>
        ))}
      </div>
      {saveError && (
        <p role="status" style={{ margin: '10px 0 0', color: '#fecaca', fontSize: '0.8rem' }}>
          Your browser couldn’t save these goals. Check your storage settings and try again.
        </p>
      )}
    </section>
  );
}
