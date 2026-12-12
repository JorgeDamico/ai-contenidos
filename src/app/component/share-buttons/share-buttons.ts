import { Component, computed, input, signal } from '@angular/core';

@Component({
  selector: 'app-share-buttons',
  standalone: true,
  templateUrl: './share-buttons.html'
})
export class ShareButtons {
  url = input.required<string>();
  title = input.required<string>();

  copied = signal(false);

  private encodedUrl = computed(() => encodeURIComponent(this.url()));
  private encodedTitle = computed(() => encodeURIComponent(this.title()));

  whatsappUrl = computed(
    () => `https://wa.me/?text=${this.encodedTitle()}%20${this.encodedUrl()}`
  );

  linkedinUrl = computed(
    () => `https://www.linkedin.com/sharing/share-offsite/?url=${this.encodedUrl()}`
  );

  xUrl = computed(
    () => `https://twitter.com/intent/tweet?text=${this.encodedTitle()}&url=${this.encodedUrl()}`
  );

  facebookUrl = computed(
    () => `https://www.facebook.com/sharer/sharer.php?u=${this.encodedUrl()}`
  );

  async copyLink(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.url());
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 2000);
    } catch {
      // Fallback silencioso si el navegador bloquea el portapapeles
    }
  }
}
