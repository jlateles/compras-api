// Monta scenarios + thresholds: uma operação por cenário, executados em sequência
// (50 VUs de cada vez), para medir o p95 isolado de cada operação.
import { VUS, RAMP_UP, HOLD, P95_LIMIT_MS } from './config.js';

const SCENARIO_SECONDS = 25; // RAMP_UP + HOLD
const GAP_SECONDS = 5;       // intervalo entre cenários

export function buildOptions(operations) {
  const scenarios = {};
  const thresholds = {};
  operations.forEach((op, i) => {
    scenarios[op.name] = {
      executor: 'ramping-vus',
      exec: op.exec,
      startTime: `${i * (SCENARIO_SECONDS + GAP_SECONDS)}s`,
      startVUs: 0,
      stages: [
        { duration: RAMP_UP, target: VUS },
        { duration: HOLD, target: VUS },
      ],
      gracefulRampDown: '0s',
      gracefulStop: '5s',
    };
    thresholds[`http_req_duration{scenario:${op.name}}`] = [`p(95)<${P95_LIMIT_MS}`];
    thresholds[`http_req_failed{scenario:${op.name}}`] = ['rate<0.01'];
  });
  return { scenarios, thresholds };
}
