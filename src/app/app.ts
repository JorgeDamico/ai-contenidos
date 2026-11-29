import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FooterComponent } from './component/footer/footer.component';
import { HeaderComponent } from './component/header/header.component';
import { WhatsappWidgetComponent } from './component/whatsapp-widget/whatsapp-widget';

@Component({
  imports: [
    RouterOutlet,
    HeaderComponent,
    FooterComponent,
    WhatsappWidgetComponent
],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
  standalone: true,
})
export class App {
  protected readonly title = signal('ai-contenidos');
}
