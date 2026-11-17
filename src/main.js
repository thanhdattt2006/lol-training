/**
 * Application Entry Point — bootstraps GameEngine cleanly when DOM is ready.
 */
import { GameEngine } from './core/Engine.js';

function bootstrap() {
    const engine = new GameEngine();
    engine.init();
    if (typeof window !== 'undefined') {
        window.__lolEngine = engine;
    }
}

if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', bootstrap, { once: true });
    } else {
        bootstrap();
    }
}
