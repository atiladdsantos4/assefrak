
import Echo from 'laravel-echo';
import Pusher from 'pusher-js';

window.Pusher = Pusher;

const echo = new Echo({
    broadcaster: 'reverb',
    key: import.meta.env.VITE_REVERB_APP_KEY,
    wsHost: import.meta.env.VITE_REVERB_HOST,
    wsPort: Number(import.meta.env.VITE_REVERB_PORT ?? 443),
    wssPort: Number(import.meta.env.VITE_REVERB_PORT ?? 443),
    forceTLS: (import.meta.env.VITE_REVERB_SCHEME ?? 'http') === 'https',
    enabledTransports: ['ws', 'wss'],
});


echo.channel('portfolio')
    .listen('.portfolio.updated', (event) => {
        console.log('Portfolio updated:', event.portfolioId);
    })
    .listen('.portfolio.deleted', (event) => {
        console.log('Portfolio deleted:', event.portfolioId);
    });

echo.channel('atendimentos')
    .listen('.AtendimentoCriado', (event) => {
        console.log('Novo atendimento:', event.ate_id);
    })
    .listen('.AtendimentoAtualizado', (event) => {
        console.log('Atendimento Atualizado:', event.ate_id);
    });

echo.channel('palestra')
    .listen('.PalestraCriada', (event) => {
        console.log('Nova palestra:', event.palestraId);
    });

export default echo;

