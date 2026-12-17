import { DOCUMENT, CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, inject, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PostService } from '../../services/post.service';
import { SeoService } from '../../services/seo.service';
import { environment } from '../../../environments/environment';
import { Post } from '../../models/post.model';
import { ShareButtons } from '../share-buttons/share-buttons';

@Component({
  selector: 'app-post',
  standalone: true,
  templateUrl: './post.component.html',
  styleUrls: ['./post.component.css'],
  imports: [CommonModule, RouterLink, ShareButtons],
})
export class PostComponent implements OnInit, OnDestroy {

  post!: Post;
  private readonly document = inject(DOCUMENT);

  constructor(
    private route: ActivatedRoute,
    private postService: PostService,
    private cdr: ChangeDetectorRef,
    private seoService: SeoService,
  ) {}

  ngOnInit(): void {

    this.route.paramMap.subscribe(params => {

      const slug = params.get('slug');

      if (!slug) {
        return;
      }

      this.postService.getPost(slug)
        .subscribe((data: any) => {

          this.post = data;
          this.setMarkdownAlternateLink(data.slug);

          this.cdr.detectChanges();
          const postKeywords = data.keywords || 'AI Contenidos, blog, tecnologia';

          const postUrl = `${environment.siteUrl}/blog/${data.slug}/`;

          this.seoService.updateSeo(
            `${data.title} | AI Contenidos`,
            data.description,
            postUrl,
            `${environment.siteUrl}/images/${data.slug}.webp`,
            postKeywords,
            'article'
          );

          this.seoService.updateArticleSchema(
            data,
            postUrl
          );

        });

    });

  }

  private setMarkdownAlternateLink(slug: string): void {
    const selector = 'link[rel="alternate"][type="text/markdown"]';
    let link = this.document.querySelector<HTMLLinkElement>(selector);

    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'alternate');
      link.setAttribute('type', 'text/markdown');
      this.document.head.appendChild(link);
    }

    const baseUrl = environment.siteUrl.replace(/\/+$/, '');
    link.setAttribute('href', `${baseUrl}/blog/${slug}.md`);
  }

  private removeMarkdownAlternateLink(): void {
    const link = this.document.querySelector('link[rel="alternate"][type="text/markdown"]');
    link?.remove();
  }

  ngOnDestroy(): void {
    this.removeMarkdownAlternateLink();
    this.document.getElementById('article-schema')?.remove();
  }
}