import { ApplicationConfig, ErrorHandler, LOCALE_ID, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, UrlSerializer, DefaultUrlSerializer, UrlTree, withInMemoryScrolling, withComponentInputBinding, withViewTransitions } from '@angular/router';
import { routes } from './app.routes';
import { provideClientHydration } from '@angular/platform-browser';
import { ChunkErrorHandler } from './core/handlers/chunk-error.handler';

export class TrailingSlashUrlSerializer extends DefaultUrlSerializer {
  override serialize(tree: UrlTree): string {
    const serialized = super.serialize(tree);
    if (serialized === '/') {
      return serialized;
    }

    const match = serialized.match(/^([^?#]*)(.*)$/);
    if (!match) {
      return serialized;
    }

    const [, rawPath, suffix] = match;
    const normalizedPath = rawPath.endsWith('/') ? rawPath : `${rawPath}/`;
    return `${normalizedPath}${suffix}`;
  }
}

export const appConfig: ApplicationConfig = {
  providers: [
    { provide: ErrorHandler, useClass: ChunkErrorHandler },
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes, withViewTransitions(),
      withComponentInputBinding(), // <-- Habilita @Input() / input() directo desde la URL
      withInMemoryScrolling({
        scrollPositionRestoration: 'enabled', // <-- 'enabled' respeta el historial (atrás/adelante) mejor que 'top'
        anchorScrolling: 'enabled'
      })
    ),
    provideClientHydration(),
    { provide: UrlSerializer, useClass: TrailingSlashUrlSerializer }
  ]
};
