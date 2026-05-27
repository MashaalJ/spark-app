export interface Hook {
  id: string;
  topic: string;
  hook: string;
  body: string;
  rabbitHoleUrl?: string;
}

export interface Spark {
  hook: string;
  topic: string;
  depth_prompt: string;
  source_url?: string;
  happened?: string;
  card_insight?: string;
}

export type FeedMode = 'timeless' | 'balanced' | 'current';

export interface Interest {
  id: string;
  label: string;
  selected: boolean;
}

export type AppScreen = 'interests' | 'feed' | 'depth' | 'settings';

export interface AppState {
  currentScreen: AppScreen;
  selectedInterests: string[];
  currentArticleIndex: number;
  notificationTime: string;
}
