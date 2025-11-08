import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { computed, inject } from '@angular/core';
import { pipe, debounceTime, distinctUntilChanged, tap, switchMap } from 'rxjs';
import { Article } from '../models/article.model';
import { SpaceflightState } from './spaceflight.state';
import {
  patchState,
  signalStore,
  withComputed,
  withMethods,
  withState,
} from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { tapResponse } from '@ngrx/operators';

const initialState: SpaceflightState = {
  articles: [],
  loading: false,
  error: null,
  filter: {
    query: '',
  },
  currentPage: 1,
  pageSize: 12,
  totalCount: 0,
};

export const SpaceflightStore = signalStore(
  { providedIn: 'root' },

  withState(initialState),

  withComputed(({ totalCount, pageSize }) => ({
    totalPages: computed(() => Math.ceil(totalCount() / pageSize())),
  })),

  withMethods((store) => ({
    updateQuery(query: string): void {
      console.log('query updated');
      patchState(store, { filter: { query }, currentPage: 1 });
    },
    goToPage(page: number): void {
      patchState(store, { currentPage: page });
    },
  })),

  withMethods((store, http = inject(HttpClient)) => ({
    loadArticles: rxMethod<void>(
      pipe(
        debounceTime(700),
        tap(() => patchState(store, { loading: true })),
        switchMap(() => {
          const query = store.filter.query();
          const limit = store.pageSize();
          const offset = (store.currentPage() - 1) * limit;

          const params: Record<string, string | number> = {
            limit,
            offset,
          };

          if (query) {
            params['search'] = query;
          }

          const url = new URL(
            'https://api.spaceflightnewsapi.net/v4/articles/'
          );
          Object.entries(params).forEach(([key, value]) =>
            url.searchParams.set(key, String(value))
          );

          return http
            .get<{ results: Article[]; count: number }>(url.toString())
            .pipe(
              tapResponse({
                next: ({ results, count }) =>
                  patchState(store, {
                    articles: results,
                    totalCount: count,
                    loading: false,
                  }),
                error: (error: HttpErrorResponse) =>
                  patchState(store, { error: error.message, loading: false }),
              })
            );
        })
      )
    ),
  }))
);
