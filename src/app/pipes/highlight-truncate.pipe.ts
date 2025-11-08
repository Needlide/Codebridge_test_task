import { Pipe, PipeTransform } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Pipe({
  name: 'highlightTruncate',
})
export class HighlightTruncatePipe implements PipeTransform {
  constructor(private sanitizer: DomSanitizer) {}

  transform(
    value: string,
    keywords: string[] | null,
    limit: number = 97
  ): SafeHtml | string {
    if (!value) {
      return '';
    }

    if (!keywords || keywords.length === 0) {
      return value.length > limit ? value.substring(0, limit) + '...' : value;
    }

    const escapeRegExp = (str: string) =>
      str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    const searchPattern = keywords.map(escapeRegExp).join('|');
    const regex = new RegExp(searchPattern, 'gi');

    const firstMatch = value.search(regex);

    if (firstMatch === -1) {
      return value.length > limit ? value.substring(0, limit) + '...' : value;
    }

    const halfLimit = Math.floor(limit / 2);
    let start = Math.max(0, firstMatch - halfLimit);
    let end = Math.min(value.length, start + limit);

    if (end === value.length) {
      start = Math.max(0, end - limit);
    }

    let excerptText = value.substring(start, end);

    if (start > 0) {
      excerptText = '... ' + excerptText;
    }
    if (end < value.length) {
      excerptText = excerptText + ' ...';
    }

    const highlightedExcerpt = excerptText.replace(
      regex,
      (match) => `<mark class="highlight">${match}</mark>`
    );

    return this.sanitizer.bypassSecurityTrustHtml(highlightedExcerpt);
  }
}
