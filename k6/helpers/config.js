// Configuração central dos testes de performance (valores vindos de `-e` / __ENV).
export const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';
export const USER_EMAIL = __ENV.USER_EMAIL || 'ana@teste.com';
export const USER_PASSWORD = __ENV.USER_PASSWORD || 'Senha@123';
export const NEW_USER_PASSWORD = __ENV.NEW_USER_PASSWORD || 'Senha@123';

// Requisitos do cliente
export const VUS = 50;            // usuários virtuais simultâneos
export const RAMP_UP = '5s';      // tempo de subida até 50 VUs
export const HOLD = '20s';        // tempo sustentado com 50 VUs
export const P95_LIMIT_MS = 200;  // threshold: p(95) < 200 ms
export const THINK_TIME_S = 1;    // pausa entre iterações de cada VU
