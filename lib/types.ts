export type VideoResult = {
  url: string;
  captionText: string;
  bgQuery: string;
  gifQuery: string;
  audioVibe: string;
  durationSeconds: number;
};

export type ChatMessage = {
  id: string;
  role: 'user' | 'bot';
  text: string;
  video?: VideoResult;
  status?: 'thinking' | 'rendering' | 'done' | 'error';
};

export type ChatApiRequest = {
  messages: { role: 'user' | 'bot'; text: string }[];
};

export type ChatApiResponse = {
  reply: string;
  video?: VideoResult;
};
