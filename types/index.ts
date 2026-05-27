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
}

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
