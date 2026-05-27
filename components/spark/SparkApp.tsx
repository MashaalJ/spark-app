'use client';

import { useEffect, useMemo, useState } from 'react';
import { AppScreen, Spark } from '@/types';
import {
  getSelectedInterests,
  setSelectedInterests,
  getNotificationTime,
  setNotificationTime,
  getUserName,
  setUserName,
} from '@/lib/interests';
import { clearDailyFeedCache } from '@/lib/feed-cache';
import { INTERESTS } from '@/lib/data';
import { InterestPicker } from './InterestPicker';
import { FeedScreen } from './FeedScreen';
import { DepthScreen } from './DepthScreen';
import { SettingsScreen } from './SettingsScreen';

export function SparkApp() {
  const [isClient, setIsClient] = useState(false);
  const [currentScreen, setCurrentScreen] = useState<AppScreen>('interests');
  const [selectedInterests, setSelectedInterestsLocal] = useState<string[]>([]);
  const [currentSpark, setCurrentSpark] = useState<Spark | null>(null);
  const [notificationTime, setNotificationTimeLocal] = useState('09:00');
  const [feedRefreshToken, setFeedRefreshToken] = useState(0);
  const [userName, setUserNameLocal] = useState('');

  useEffect(() => {
    console.log(
      'API key loaded: ' +
        (process.env.NEXT_PUBLIC_GEMINI_API_KEY ? 'YES' : 'MISSING')
    );
    setIsClient(true);
    const saved = getSelectedInterests();
    const savedTime = getNotificationTime();
    const savedName = getUserName();

    if (saved.length > 0) {
      setSelectedInterestsLocal(saved);
      setCurrentScreen('feed');
    } else {
      setCurrentScreen('interests');
    }
    setNotificationTimeLocal(savedTime);
    setUserNameLocal(savedName);
  }, []);

  const interestLabels = useMemo(
    () =>
      selectedInterests.map(
        (id) => INTERESTS.find((i) => i.id === id)?.label ?? id
      ),
    [selectedInterests]
  );

  if (!isClient) {
    return <div className="w-full h-screen bg-spark-bg" />;
  }

  const handleSelectInterests = (interests: string[]) => {
    setSelectedInterestsLocal(interests);
    setSelectedInterests(interests);
    setUserName(userName);
    setCurrentSpark(null);
    setCurrentScreen('feed');
  };

  const handleNameChange = (name: string) => {
    setUserNameLocal(name);
  };

  const handleGoToDepth = (spark: Spark) => {
    setCurrentSpark(spark);
    setCurrentScreen('depth');
  };

  const handleBackFromDepth = () => {
    setCurrentScreen('feed');
  };

  const handleOpenSettings = () => {
    setCurrentScreen('settings');
  };

  const handleBackFromSettings = () => {
    setCurrentScreen('feed');
  };

  const handleEditInterests = () => {
    setCurrentScreen('interests');
  };

  const handleNotificationTimeChange = (time: string) => {
    setNotificationTimeLocal(time);
    setNotificationTime(time);
  };

  const handleRefreshBriefing = () => {
    clearDailyFeedCache();
    setFeedRefreshToken((t) => t + 1);
    setCurrentScreen('feed');
  };

  return (
    <>
      {currentScreen === 'interests' && (
        <InterestPicker
          interests={INTERESTS}
          userName={userName}
          onNameChange={handleNameChange}
          onSelect={handleSelectInterests}
        />
      )}

      {currentScreen === 'feed' && selectedInterests.length > 0 && (
        <FeedScreen
          key={`${selectedInterests.join(',')}-${feedRefreshToken}`}
          interestLabels={interestLabels}
          userName={userName}
          refreshToken={feedRefreshToken}
          onDepth={handleGoToDepth}
          onSettings={handleOpenSettings}
        />
      )}

      {currentScreen === 'depth' && currentSpark && (
        <DepthScreen spark={currentSpark} onBack={handleBackFromDepth} />
      )}

      {currentScreen === 'settings' && (
        <SettingsScreen
          notificationTime={notificationTime}
          onBack={handleBackFromSettings}
          onEditInterests={handleEditInterests}
          onNotificationTimeChange={handleNotificationTimeChange}
          onRefreshBriefing={handleRefreshBriefing}
        />
      )}
    </>
  );
}
