'use client';

import { ChevronLeft } from 'lucide-react';
import { useState } from 'react';
import { FeedMode } from '@/types';

interface SettingsScreenProps {
  notificationTime: string;
  feedMode: FeedMode;
  onBack: () => void;
  onEditInterests: () => void;
  onNotificationTimeChange: (time: string) => void;
  onFeedModeChange: (mode: FeedMode) => void;
  onRefreshBriefing?: () => void;
}

export function SettingsScreen({
  notificationTime,
  feedMode,
  onBack,
  onEditInterests,
  onNotificationTimeChange,
  onFeedModeChange,
  onRefreshBriefing,
}: SettingsScreenProps) {
  const [time, setTime] = useState(notificationTime);

  const handleTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = e.target.value;
    setTime(newTime);
    onNotificationTimeChange(newTime);
  };

  return (
    <div className="w-full min-h-screen bg-spark-bg text-spark-text pt-20 pb-12 px-6">
      <div className="max-w-2xl mx-auto">
        {/* Back Button */}
        <button
          onClick={onBack}
          className="flex items-center gap-2 mb-8 text-spark-accent hover:opacity-70 transition-opacity"
        >
          <ChevronLeft className="w-5 h-5" />
          <span>Back</span>
        </button>

        <h1 className="font-serif text-4xl mb-12 text-spark-text">Settings</h1>

        <div className="space-y-8">
          <div className="animate-slide-up">
            <h2 className="font-code text-xs tracking-wider uppercase text-spark-accent mb-4">
              Learning Mode
            </h2>
            <div className="rounded-lg bg-spark-light-gray p-1 flex flex-col sm:flex-row gap-1">
              {[
                { id: 'timeless', label: 'Mostly timeless' },
                { id: 'balanced', label: 'Balanced' },
                { id: 'current', label: 'Mostly current' },
              ].map((mode) => (
                <button
                  key={mode.id}
                  onClick={() => onFeedModeChange(mode.id as FeedMode)}
                  className={`flex-1 px-3 py-2 rounded-md text-sm transition-all ${
                    feedMode === mode.id
                      ? 'bg-spark-bg text-spark-accent shadow-sm'
                      : 'text-spark-text/80 hover:text-spark-text'
                  }`}
                >
                  {mode.label}
                </button>
              ))}
            </div>
            <p className="text-spark-text/60 text-sm mt-2">
              Timeless concepts, a mix, or more current ideas — always as learnable insights, not news.
            </p>
          </div>

          {/* Interests Section */}
          <div className="animate-slide-up">
            <h2 className="font-code text-xs tracking-wider uppercase text-spark-accent mb-4">
              Preferences
            </h2>
            <button
              onClick={onEditInterests}
              className="w-full p-6 rounded-lg bg-spark-light-gray hover:bg-spark-light-gray/80 text-spark-text transition-colors text-left flex items-center justify-between group"
            >
              <span className="font-medium">Edit Topics of Interest</span>
              <span className="text-spark-accent group-hover:translate-x-1 transition-transform">→</span>
            </button>
          </div>

          {/* Refresh briefing */}
          {onRefreshBriefing && (
            <div className="animate-slide-up" style={{ animationDelay: '0.05s' }}>
              <h2 className="font-code text-xs tracking-wider uppercase text-spark-accent mb-4">
                Deck
              </h2>
              <button
                onClick={onRefreshBriefing}
                className="w-full p-6 rounded-lg bg-spark-light-gray hover:bg-spark-light-gray/80 text-spark-text transition-colors text-left flex items-center justify-between group"
              >
                <span className="font-medium">Refresh today&apos;s deck</span>
                <span className="text-spark-accent group-hover:translate-x-1 transition-transform">↻</span>
              </button>
              <p className="text-spark-text/50 text-sm font-code mt-2">
                Clears today&apos;s cache and generates a fresh set of cards
              </p>
            </div>
          )}

          {/* Notification Settings */}
          <div className="animate-slide-up" style={{ animationDelay: '0.1s' }}>
            <h2 className="font-code text-xs tracking-wider uppercase text-spark-accent mb-4">
              Daily Digest
            </h2>
            <div className="space-y-3">
              <label className="block">
                <span className="text-spark-text/70 text-sm mb-2 block">
                  Send daily digest at
                </span>
                <input
                  type="time"
                  value={time}
                  onChange={handleTimeChange}
                  className="w-full px-4 py-3 rounded-lg bg-spark-light-gray text-spark-text border border-spark-light-gray focus:border-spark-accent focus:outline-none transition-colors"
                />
              </label>
              <p className="text-spark-text/50 text-sm font-code">
                Get a personalized spark each morning at your preferred time
              </p>
            </div>
          </div>

          {/* About Section */}
          <div className="animate-slide-up border-t border-spark-light-gray pt-8" style={{ animationDelay: '0.2s' }}>
            <h2 className="font-code text-xs tracking-wider uppercase text-spark-accent mb-4">
              About
            </h2>
            <div className="space-y-3 text-spark-text/70">
              <p>
                <span className="font-semibold text-spark-text">Spark</span> is your intellectual learning deck.
              </p>
              <p>
                It turns your interests into clear, relayable ideas — the kind of knowledge that makes you interesting in conversation.
              </p>
              <p>
                Use Learning Mode to shift between timeless concepts and ideas with more current context.
              </p>
              <p className="text-xs pt-4">
                Version 1.0 • Made with curiosity
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
