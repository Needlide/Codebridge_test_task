import { Pipe, PipeTransform } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Pipe({
  name: 'highlight',
})
export class HighlightPipe implements PipeTransform {
  constructor(private sanitizer: DomSanitizer) {}

  transform(value: string, keywords: string[] | null): SafeHtml {
    if (!keywords || keywords.length === 0 || !value) {
      return value;
    }

    const escapeRegExp = (str: string) =>
      str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    const searchPattern = keywords.map(escapeRegExp).join('|');

    const regex = new RegExp(searchPattern, 'gi');

    const highlightedText = value.replace(
      regex,
      (match) => `<mark class="highlight">${match}</mark>`
    );

    return this.sanitizer.bypassSecurityTrustHtml(highlightedText);
  }
}
