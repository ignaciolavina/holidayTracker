import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { useInbox } from '@/lib/queries';
import { Alert } from '@/components/ui/alert';
import { PageHeader, Loading } from '@/components/PageHeader';
import { DecisionButtons, Empty, RequestRow, Section } from '@/features/admin/common';

/**
 * Peticiones: las solicitudes pendientes de tu equipo (reportes directos y todo lo que cuelga de ellos).
 * Solo aparece en el menú si tienes equipo a tu cargo. La vista de Administración → Resumen sigue mostrando todas.
 */
export default function InboxPage() {
  const { user } = useAuth();
  const q = useInbox(!!user);
  if (q.isLoading) return <Loading />;
  if (q.isError || !q.data) return <Alert variant="destructive">No se han podido cargar las peticiones.</Alert>;
  if (!q.data.hasTeam) return <Navigate to="/" replace />;

  const pending = q.data.pending;
  const urgent = pending.filter((r) => r.urgent || r.escalatedAt);
  const rest = pending.filter((r) => !r.urgent && !r.escalatedAt);

  return (
    <div className="space-y-4" data-testid="inbox-page">
      <PageHeader
        title="Peticiones"
        description="Solicitudes de vacaciones de tu equipo pendientes de aprobar."
      />
      {pending.length === 0 ? (
        <Section title="Pendientes" count={0} testId="inbox-pending">
          <Empty>Tu equipo no tiene solicitudes pendientes. ¡Todo al día!</Empty>
        </Section>
      ) : (
        <>
          {urgent.length > 0 && (
            <Section title="Urgentes y escaladas" count={urgent.length} tone="danger" testId="inbox-urgent">
              <ul className="space-y-2">
                {urgent.map((r) => (
                  <RequestRow key={r.id} r={r} actions={<DecisionButtons request={r} />} />
                ))}
              </ul>
            </Section>
          )}
          <Section title="Pendientes" count={rest.length} testId="inbox-pending">
            {rest.length === 0 ? (
              <Empty>No hay más solicitudes pendientes.</Empty>
            ) : (
              <ul className="space-y-2">
                {rest.map((r) => (
                  <RequestRow key={r.id} r={r} actions={<DecisionButtons request={r} />} />
                ))}
              </ul>
            )}
          </Section>
        </>
      )}
      {user?.role === 'admin' && (
        <p className="text-xs text-muted-foreground">
          Aquí ves las de tu equipo. Las pendientes de toda la empresa siguen en{' '}
          <Link to="/admin" className="font-medium text-primary hover:underline">
            Administración → Resumen
          </Link>
          .
        </p>
      )}
    </div>
  );
}
