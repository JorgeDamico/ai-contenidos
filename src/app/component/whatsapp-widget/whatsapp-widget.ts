import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

interface QuickOption {
  label: string;
  message: string;
}

@Component({
  selector: 'app-whatsapp-widget',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './whatsapp-widget.html',
  styleUrl: './whatsapp-widget.css'
})
export class WhatsappWidgetComponent {
  readonly phone = '5492664025478';
  readonly defaultGreeting = 'Hola AI Contenidos, quisiera hacer una consulta';

  isOpen = signal(false);
  customMessage = signal('');

  readonly quickOptions: QuickOption[] = [
    {
      label: 'Web, sistemas o apps',
      message: 'Hola AI Contenidos, quisiera consultar por desarrollo web, sistemas o aplicaciones.'
    },
    {
      label: 'SEO y posicionamiento',
      message: 'Hola AI Contenidos, quisiera consultar sobre SEO y posicionamiento web.'
    },
    {
      label: 'Pedir presupuesto',
      message: this.defaultGreeting
    }
  ];

  toggle(): void {
    this.isOpen.update(open => !open);
  }

  close(): void {
    this.isOpen.set(false);
  }

  sendMessage(text?: string): void {
    const finalText = (text ?? this.customMessage()).trim() || this.defaultGreeting;
    const url = `https://wa.me/${this.phone}?text=${encodeURIComponent(finalText)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    this.customMessage.set('');
    this.close();
  }
}