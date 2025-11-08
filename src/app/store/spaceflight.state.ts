import { Article } from '../models/article.model';

export type SpaceflightState = {
  articles: Article[];
  loading: boolean;
  error: string | null;
  filter: {
    query: string;
  };
  currentPage: number;
  pageSize: number;
  totalCount: number;
};
