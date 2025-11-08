import { HttpClient } from '@angular/common/http';
import { Component, effect, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { SpaceflightStore } from '../../store/spaceflight.store';
import { Article } from '../../models/article.model';
import { map } from 'rxjs/operators';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-article-details',
  imports: [],
  templateUrl: './article-details.component.html',
  styleUrl: './article-details.component.scss',
})
export class ArticleDetailsComponent {
  private route = inject(ActivatedRoute);
  private store = inject(SpaceflightStore);
  private http = inject(HttpClient);

  article = signal<Article | null>(null);
  loading = signal(true);
  error = signal<string | null>(null);

  private id$ = this.route.paramMap.pipe(map((params) => params.get('id')));

  constructor() {
    const articleId = toSignal(this.id$)();

    effect(() => {
      this.loading.set(true);

      if (!articleId) {
        this.error.set('Article ID not found.');
        this.loading.set(false);
        return;
      }

      const articleFromStore = this.store
        .articles()
        .find((a) => a.id === +articleId);

      if (articleFromStore) {
        console.log('Article found in store cache.');
        this.article.set(articleFromStore);
        this.loading.set(false);
      } else {
        console.log('Article not in cache. Fetching from API...');
        this.http
          .get<Article>(
            `https://api.spaceflightnewsapi.net/v4/articles/${articleId}`
          )
          .subscribe({
            next: (apiArticle) => {
              this.article.set(apiArticle);
              this.loading.set(false);
            },
            error: () => {
              this.error.set('Failed to load article.');
              this.loading.set(false);
            },
          });
      }
    });
  }
}
