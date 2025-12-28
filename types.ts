
export enum PersonaType {
  HYPE_MAN = 'HYPE_MAN',
  SHARK = 'SHARK'
}

export interface BudgetCategory {
  category: string;
  amount: string;
  description: string;
}

export interface FeedbackResponse {
  analysis: string;
  slogans: string[];
  budgetBreakdown: BudgetCategory[];
  totalEstimatedBudget: string;
  governmentSchemes: string[];
  refinedIdea?: string;
  sources?: { uri: string; title: string }[];
}

export interface User {
  name: string;
  email: string;
}

export interface AppState {
  user: User | null;
  persona: PersonaType;
  pitch: string;
  isLoading: boolean;
  isImproving: boolean;
  feedback: FeedbackResponse | null;
  error: string | null;
}
