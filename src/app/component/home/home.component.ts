import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SeoService } from '../../services/seo.service';
import { environment } from '../../../environments/environment';
import { ContactComponent } from '../contact/contact.component';

@Component({
  standalone: true,
  imports: [RouterLink, ContactComponent],
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit {

  constructor(
    private seoService: SeoService
  ) {}

  ngOnInit(): void {
    this.seoService.removeArticleSchema();
    this.seoService.updateSeo(
      'AI Contenidos | SEO y Marketing Digital',
      'Servicios SEO y contenidos optimizados para Google.',
      `${environment.siteUrl}/`,
      `${environment.siteUrl}/images/og-home.png`
    );
  }

}