import { describe, expect, it } from 'vitest';
import { loginAs, makeUser, standardOrg, useDb } from './helpers';

useDb('visibility');

/** Árbol: root → manager → (employee, peer); root → manager2 → other. */
async function org() {
  const base = await standardOrg();
  const manager2 = await makeUser({ email: 'manager2@test.local', name: 'Mario Manager2', role: 'admin', managerId: base.root._id, calendarId: base.cal._id, openYears: [2026] });
  const other = await makeUser({ email: 'other@test.local', name: 'Olga Otra', managerId: manager2._id, calendarId: base.cal._id, openYears: [2026] });
  return { ...base, manager2, other };
}

const namesOf = (users: Array<{ name: string }>) => users.map((u) => u.name).sort();

describe('visibilidad del calendario de equipo', () => {
  it('un empleado ve a sus compañeros, pero no a su manager, a los de arriba ni a otros equipos', async () => {
    await org();
    const u = await loginAs('emp@test.local');
    const res = await u.get('/api/calendar/team?month=2026-03');
    expect(res.status).toBe(200);
    expect(namesOf(res.body.users)).toEqual(['Elena Empleada', 'Pablo Compañero']);
    expect(res.body.managers).toEqual([]);
    // tampoco aparecen en el listado de usuarios ni en el organigrama
    expect(namesOf((await u.get('/api/users')).body)).toEqual(['Elena Empleada', 'Pablo Compañero']);
    expect(namesOf((await u.get('/api/org/tree')).body)).toEqual(['Elena Empleada', 'Pablo Compañero']);
  });

  it('un manager ve a su equipo y a lo que cuelga de él, no a su jefe ni a otros managers', async () => {
    const { manager } = await org();
    const m = await loginAs('manager@test.local');
    const res = await m.get('/api/calendar/team?month=2026-03');
    expect(namesOf(res.body.users)).toEqual(['Elena Empleada', 'Marta Manager', 'Pablo Compañero']);
    expect(res.body.managers.map((x: { id: string }) => x.id)).toEqual([String(manager._id)]);
  });

  it('no se puede saltar la restricción pidiendo el equipo de otro manager', async () => {
    const { manager2 } = await org();
    const m = await loginAs('manager@test.local');
    const res = await m.get(`/api/calendar/team?month=2026-03&scope=manager&managerId=${manager2._id}`);
    expect(res.status).toBe(200);
    expect(res.body.users).toEqual([]);
  });

  it('el admin raíz ve a toda la empresa', async () => {
    await org();
    const r = await loginAs('root@test.local');
    const res = await r.get('/api/calendar/team?month=2026-03');
    expect(res.body.users).toHaveLength(6);
  });
});

describe('bandeja de Peticiones', () => {
  it('muestra las pendientes de quien cuelga de mí, y solo a quien tiene equipo', async () => {
    const { employee } = await org();
    const e = await loginAs('emp@test.local');
    const created = await e.post('/api/requests', { kind: 'VACATION', startDate: '2026-03-10', endDate: '2026-03-11' });
    expect(created.status).toBe(201);

    const m = await loginAs('manager@test.local');
    const inbox = (await m.get('/api/requests/inbox')).body;
    expect(inbox.hasTeam).toBe(true);
    expect(inbox.pending.map((r: { userId: string }) => r.userId)).toEqual([String(employee._id)]);
    expect(inbox.pending[0].can.approve).toBe(true);

    const root = (await (await loginAs('root@test.local')).get('/api/requests/inbox')).body;
    expect(root.pending).toHaveLength(1);

    const other = (await (await loginAs('manager2@test.local')).get('/api/requests/inbox')).body;
    expect(other).toEqual({ hasTeam: true, pending: [] });

    expect((await e.get('/api/requests/inbox')).status).toBe(403);
  });
});

describe('manager que no es admin', () => {
  it('ve a su equipo, tiene Peticiones y aprueba solo las de quien cuelga de él', async () => {
    const { root, employee, peer, cal } = await org();
    // Pablo pasa a ser manager (sin ser admin) de una nueva persona
    const nuevo = await makeUser({ email: 'nuevo@test.local', name: 'Nuria Nueva', managerId: root._id, calendarId: cal._id, openYears: [2026] });
    const r = await loginAs('root@test.local');
    expect((await r.patch(`/api/users/${nuevo._id}`, { managerId: String(peer._id), reason: 'test' })).status).toBe(200);

    const n = await loginAs('nuevo@test.local');
    const mine = await n.post('/api/requests', { kind: 'VACATION', startDate: '2026-03-10', endDate: '2026-03-11' });
    expect(mine.status).toBe(201);
    const e = await loginAs('emp@test.local');
    const other = await e.post('/api/requests', { kind: 'VACATION', startDate: '2026-03-12', endDate: '2026-03-12' });

    const p = await loginAs('peer@test.local');
    const team = await p.get('/api/calendar/team?month=2026-03');
    expect(namesOf(team.body.users)).toEqual(['Nuria Nueva', 'Pablo Compañero']);

    const inbox = (await p.get('/api/requests/inbox')).body;
    expect(inbox.hasTeam).toBe(true);
    expect(inbox.pending.map((x: { id: string }) => x.id)).toEqual([mine.body.id]);

    // puede ver el saldo y el calendario de su equipo, no los de otros
    expect((await p.get(`/api/balances/${nuevo._id}`)).status).toBe(200);
    expect((await p.get(`/api/balances/${employee._id}`)).status).toBe(403);
    expect((await p.get(`/api/calendar/user/${nuevo._id}`)).status).toBe(200);
    expect((await p.get(`/api/requests/${other.body.id}`)).status).toBe(404);

    // aprueba la de su equipo, no la de otro equipo, y no tiene panel de admin
    expect((await p.post(`/api/requests/${other.body.id}/approve`, {})).status).toBe(403);
    const ok = await p.post(`/api/requests/${mine.body.id}/approve`, {});
    expect(ok.status).toBe(200);
    expect(ok.body.status).toBe('APPROVED');
    expect((await p.get('/api/admin/overview')).status).toBe(403);
  });
});
