'use client';

import { useState } from 'react';
import { Interest } from '@/types';

interface InterestPickerProps {
  interests: Interest[];
  userName: string;
  onNameChange: (name: string) => void;
  onSelect: (selectedIds: string[]) => void;
}

export function InterestPicker({
  interests,
  userName,
  onNameChange,
  onSelect,
}: InterestPickerProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const toggleInterest = (id: string) => {
    const newSelected = new Set(selected);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelected(newSelected);
  };

  const handleStart = () => {
    if (selected.size >= 2) {
      onSelect(Array.from(selected));
    }
  };

  return (
    <div className="w-full min-h-screen bg-spark-bg text-spark-text flex flex-col items-center justify-center px-6 py-8">
      <div className="w-full max-w-2xl">
        {/* Logo & Title */}
        <div className="text-center mb-12 animate-fade-in">
          <h1 className="font-serif text-5xl md:text-6xl mb-4">Spark</h1>
          <p className="text-spark-text/70 text-lg font-light">
            Your personal intellectual learning deck — ideas you can remember and share
          </p>
        </div>

        <div className="mb-8">
          <label className="block text-spark-text/70 text-sm mb-2 font-code">
            What should we call you?
          </label>
          <input
            type="text"
            value={userName}
            onChange={(e) => onNameChange(e.target.value)}
            placeholder="Your name"
            className="w-full px-4 py-3 rounded-lg bg-spark-light-gray text-spark-text border border-spark-light-gray focus:border-spark-accent focus:outline-none transition-colors"
            maxLength={40}
          />
        </div>

        {/* Interests Grid */}
        <div className="mb-12">
          <h2 className="font-code text-xs tracking-wider uppercase text-spark-accent mb-8">
            What do you want to learn about?
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 max-h-[45vh] overflow-auto pr-1">
            {interests.map((interest) => (
              <button
                key={interest.id}
                onClick={() => toggleInterest(interest.id)}
                className={`px-6 py-4 rounded-lg font-medium transition-all duration-200 ${
                  selected.has(interest.id)
                    ? 'bg-spark-accent text-spark-bg shadow-spark-glow'
                    : 'bg-spark-light-gray text-spark-text hover:bg-spark-light-gray/80'
                }`}
              >
                {interest.label}
              </button>
            ))}
          </div>
        </div>

        {/* Helper Text */}
        <p className="text-center text-spark-text/50 text-sm mb-8 font-code">
          Pick at least 2 topics to build your deck
        </p>

        {/* CTA Button */}
        <button
          onClick={handleStart}
          disabled={selected.size < 2}
          className={`w-full py-4 rounded-lg font-serif text-lg transition-all duration-200 ${
            selected.size >= 2
              ? 'bg-spark-accent text-spark-bg shadow-spark-glow-lg hover:shadow-spark-glow cursor-pointer hover:scale-105 active:scale-95'
              : 'bg-spark-light-gray text-spark-text/50 cursor-not-allowed'
          }`}
        >
          Let&apos;s Go
        </button>
      </div>
    </div>
  );
}
