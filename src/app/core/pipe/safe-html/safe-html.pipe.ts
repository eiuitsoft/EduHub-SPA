import { Pipe, PipeTransform } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import DOMPurify from 'dompurify';

@Pipe({ name: 'safeHtml' })
export class SafeHtmlPipe implements PipeTransform {
  constructor(private sanitizer: DomSanitizer) {}

  transform(html: string): SafeHtml {
    if (!html) {
      return '';
    }
    // Làm sạch triệt để mọi payload độc hại (XSS, onerror, script, javascript: protocol)
    const cleanHtml = DOMPurify.sanitize(html, {
      ADD_ATTR: ['target']
    });
    return this.sanitizer.bypassSecurityTrustHtml(cleanHtml);
  }
}
