const INTERESTS_KEY = 'spark_interests';
const NOTIFICATION_TIME_KEY = 'spark_notification_time';
const USER_NAME_KEY = 'spark_user_name';

export function getSelectedInterests(): string[] {
  if (typeof window === 'undefined') return [];
  let stored = localStorage.getItem(INTERESTS_KEY);
  if (!stored) {
    const legacy = localStorage.getItem('spark_selected_interests');
    if (legacy) {
      localStorage.setItem(INTERESTS_KEY, legacy);
      localStorage.removeItem('spark_selected_interests');
      stored = legacy;
    }
  }
  return stored ? JSON.parse(stored) : [];
}

export function setSelectedInterests(interests: string[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(INTERESTS_KEY, JSON.stringify(interests));
}

export function hasUserOnboarded(): boolean {
  if (typeof window === 'undefined') return false;
  return getSelectedInterests().length > 0;
}

export function getNotificationTime(): string {
  if (typeof window === 'undefined') return '09:00';
  return localStorage.getItem(NOTIFICATION_TIME_KEY) || '09:00';
}

export function setNotificationTime(time: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(NOTIFICATION_TIME_KEY, time);
}

export function clearAllData(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(INTERESTS_KEY);
  localStorage.removeItem(NOTIFICATION_TIME_KEY);
  localStorage.removeItem(USER_NAME_KEY);
}

export function getUserName(): string {
  if (typeof window === 'undefined') return '';
  return (localStorage.getItem(USER_NAME_KEY) || '').trim();
}

export function setUserName(name: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(USER_NAME_KEY, name.trim());
}
