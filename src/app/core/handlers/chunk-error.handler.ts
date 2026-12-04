import { ErrorHandler, Injectable } from '@angular/core';

@Injectable()
export class ChunkErrorHandler implements ErrorHandler {
  handleError(error: unknown): void {
    const err = error as { message?: string; reason?: { message?: string }; cause?: { message?: string } };
    const message = [
      err?.message,
      err?.reason?.message,
      err?.cause?.message,
      String(error)
    ]
      .filter(Boolean)
      .join(' ');

    if (
      message.includes('Failed to fetch dynamically imported module') ||
      message.includes('Importing a module script failed') ||
      message.includes('ChunkLoadError')
    ) {
      const lastReload = Number(sessionStorage.getItem('chunk_reload_at') || '0');
      if (Date.now() - lastReload > 10000) {
        sessionStorage.setItem('chunk_reload_at', String(Date.now()));
        window.location.reload();
        return;
      }
    }

    console.error(error);
  }
}