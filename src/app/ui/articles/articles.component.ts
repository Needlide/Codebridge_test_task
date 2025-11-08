import { Component, computed, effect, inject } from '@angular/core';
import { SpaceflightStore } from '../../store/spaceflight.store';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HighlightPipe } from '../../pipes/highlight.pipe';
import { HighlightTruncatePipe } from '../../pipes/highlight-truncate.pipe';

@Component({
  selector: 'app-articles',
  imports: [
    RouterLink,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatCardModule,
    MatButtonModule,
    DatePipe,
    HighlightPipe,
    HighlightTruncatePipe,
  ],
  templateUrl: './articles.component.html',
  styleUrl: './articles.component.scss',
})
export class ArticlesComponent {
  readonly store = inject(SpaceflightStore);

  searchKeywords = computed(() => {
    const query = this.store.filter.query().trim().toLowerCase();
    return query ? query.split(' ').filter((kw) => kw !== '') : null;
  });

  constructor() {
    effect(() => {
      const query = this.store.filter.query();
      const page = this.store.currentPage();
      this.store.loadArticles();
    });
  }
}
