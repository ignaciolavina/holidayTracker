import { Router } from 'express';
import { adjustmentSchema, yearOf } from '@ht/shared';
import { actorOf, idParam, parse, route, yearParam } from '../route';
import { getBalance } from '../../services/balance/state';
import { adjustBalance, balancesCsv, listBalances, listLedger } from '../../services/balance/admin';
import { clock } from '../../lib/clock';
import { forbidden } from '../../lib/errors';
import { canSeeUserData } from '../../services/tree';

export function balanceRoutes(): Router {
  const r = Router();
  const base = '/api/balances';
  const thisYear = () => yearOf(clock.today());
  route(r, base, 'get', '/me', 'auth', async (req) => getBalance(actorOf(req).id!, yearParam(req.query.year, thisYear())));
  route(r, base, 'get', '/export.csv', 'admin', async (req, res) => {
    const year = yearParam(req.query.year, thisYear());
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="saldos-${year}.csv"`);
    res.send(balancesCsv(await listBalances(year)));
  });
  route(r, base, 'get', '/', 'admin', async (req) => listBalances(yearParam(req.query.year, thisYear())));
  // admins, y managers sobre quien cuelga de ellos (para decidir con el saldo delante)
  route(r, base, 'get', '/:userId', 'auth', async (req) => {
    const userId = idParam(req, 'userId');
    if (!(await canSeeUserData(actorOf(req), userId))) throw forbidden('ADMIN_ONLY', 'Solo puedes ver el saldo de tu equipo.');
    return getBalance(userId, yearParam(req.query.year, thisYear()));
  });
  route(r, base, 'post', '/:userId/adjust', 'admin', async (req) =>
    adjustBalance(actorOf(req), idParam(req, 'userId'), parse(adjustmentSchema, req.body)),
  );
  return r;
}

export function ledgerRoutes(): Router {
  const r = Router();
  const base = '/api/ledger';
  const y = (v: unknown) => (v === undefined ? undefined : yearParam(v, yearOf(clock.today())));
  route(r, base, 'get', '/me', 'auth', async (req) => listLedger(actorOf(req).id!, y(req.query.year)));
  route(r, base, 'get', '/:userId', 'admin', async (req) => listLedger(idParam(req, 'userId'), y(req.query.year)));
  return r;
}
