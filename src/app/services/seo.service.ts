import { Injectable, Inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { Meta, Title } from '@angular/platform-browser';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class SeoService {

  constructor(
    private title: Title,
    private meta: Meta,
    @Inject(DOCUMENT) private document: Document
  ) {}

  updateSeo(
    title: string,
    description: string,
    url: string,
    image?: string,
    keywords?: string,
    ogType: 'website' | 'article' = 'website'
  ): void {
    const cleanBase = environment.siteUrl.replace(/\/+$/, '');
    const normalizedUrl = this.normalizeUrl(url, cleanBase);
    const normalizedImage = this.normalizeImageUrl(
      image || `${cleanBase}/images/og-home.jpg`,
      cleanBase
    );

    this.title.setTitle(title);

    this.meta.updateTag({ name: 'description', content: description });

    // Open Graph (WhatsApp, LinkedIn, Facebook)
    this.meta.updateTag({ property: 'og:site_name', content: 'AI Contenidos y SEO' });
    this.meta.updateTag({ property: 'og:locale', content: 'es_AR' });
    this.meta.updateTag({ property: 'og:title', content: title });
    this.meta.updateTag({ property: 'og:description', content: description });
    this.meta.updateTag({ property: 'og:type', content: ogType });
    this.meta.updateTag({ property: 'og:url', content: normalizedUrl });
    this.meta.updateTag({ property: 'og:image', content: normalizedImage });
    this.meta.updateTag({ property: 'og:image:secure_url', content: normalizedImage });
    this.meta.updateTag({ property: 'og:image:width', content: '1200' });
    this.meta.updateTag({ property: 'og:image:height', content: '630' });

    const mimeType = this.getImageMimeType(normalizedImage);
    if (mimeType) {
      this.meta.updateTag({ property: 'og:image:type', content: mimeType });
    }

    // Twitter / X
    this.meta.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
    this.meta.updateTag({ name: 'twitter:title', content: title });
    this.meta.updateTag({ name: 'twitter:description', content: description });
    this.meta.updateTag({ name: 'twitter:image', content: normalizedImage });

    this.meta.updateTag({ name: 'robots', content: 'index,follow' });

    if (keywords) {
      this.meta.updateTag({ name: 'keywords', content: keywords });
    } else {
      this.meta.removeTag("name='keywords'");
    }

    this.updateCanonical(normalizedUrl);
  }

  private normalizeUrl(url: string, cleanBase: string): string {
    if (!url) return `${cleanBase}/`;
    const cleanUrl = url.replace(/\/+$/, '');
    return `${cleanUrl}/`;
  }

  private normalizeImageUrl(image: string, cleanBase: string): string {
    const trimmed = image.trim();
    if (/^https?:\/\//i.test(trimmed)) {
      return trimmed.replace(/^http:\/\//i, 'https://');
    }
    const cleanPath = trimmed.replace(/^\/+/, '');
    return `${cleanBase}/${cleanPath}`;
  }

  private getImageMimeType(url: string): string | null {
    const clean = url.split('?')[0].toLowerCase();
    if (clean.endsWith('.jpg') || clean.endsWith('.jpeg')) return 'image/jpeg';
    if (clean.endsWith('.png')) return 'image/png';
    if (clean.endsWith('.webp')) return 'image/webp';
    return null;
  }

  private updateCanonical(url: string): void {
    let link = this.document.querySelector(
      '#canonical-link'
    ) as HTMLLinkElement | null;

    if (!link) {
      link = this.document.querySelector(
        'link[rel="canonical"]'
      ) as HTMLLinkElement | null;
    }

    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'canonical');
      link.setAttribute('id', 'canonical-link');
      this.document.head.appendChild(link);
    }

    link.setAttribute('href', url);
  }

  updateArticleSchema(post: any, url: string, keywords?: string): void {
    const cleanBase = environment.siteUrl.replace(/\/+$/, '');
    const normalizedUrl = this.normalizeUrl(url, cleanBase);
    const normalizedImage = this.normalizeImageUrl(
      post?.image || `${cleanBase}/images/og-home.jpg`,
      cleanBase
    );

    const schema: Record<string, any> = {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: post.title,
      description: post.description,
      author: {
        '@type': 'Person',
        name: post.author,
        url: `${cleanBase}/`
      },
      publisher: {
        '@type': 'Organization',
        name: 'AI Contenidos y SEO',
        logo: {
          '@type': 'ImageObject',
          url: `${cleanBase}/logo.png`
        }
      },
      datePublished: post.datePublished,
      dateModified: post.dateModified,
      image: normalizedImage,
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': normalizedUrl
      }
    };

    const finalKeywords = keywords || post.keywords;
    if (finalKeywords) {
      schema['keywords'] = finalKeywords;
    }

    let script = this.document.getElementById(
      'article-schema'
    ) as HTMLScriptElement | null;

    if (!script) {
      script = this.document.createElement('script');
      script.type = 'application/ld+json';
      script.id = 'article-schema';
      this.document.head.appendChild(script);
    }

    script.text = JSON.stringify(schema);
  }

  removeArticleSchema(): void {
    const script = this.document.getElementById('article-schema');
    if (script) {
      script.remove();
    }
  }
}