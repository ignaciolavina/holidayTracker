import type { ReactNode } from 'react';
import { CalendarCheck, CalendarRange, Hourglass, Snowflake, Sun } from 'lucide-react';
import { PageHeader } from '@/components/PageHeader';
import { Badge } from '@/components/ui/badge';

/** Información para toda la plantilla: criterios de planificación y regularización de vacaciones. */

function Point({ n, title, icon: Icon, children }: { n: number; title: string; icon: typeof Sun; children: ReactNode }) {
  return (
    <section className="rounded-lg border bg-card p-5 shadow-sm" aria-labelledby={`info-${n}`}>
      <h2 id={`info-${n}`} className="mb-3 flex items-center gap-3 text-lg font-semibold">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand text-sm font-bold text-white">{n}</span>
        <span className="flex-1">{title}</span>
        <Icon className="h-5 w-5 text-brand" aria-hidden />
      </h2>
      <div className="space-y-3 text-sm leading-relaxed text-foreground/90">{children}</div>
    </section>
  );
}

function Period({ icon: Icon, label, range }: { icon: typeof Sun; label: string; range: string }) {
  return (
    <div className="flex items-start gap-3 rounded-md border border-brand/20 bg-brand-soft p-4">
      <Icon className="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden />
      <div>
        <p className="text-2xl font-bold leading-none text-brand">
          5 <span className="text-sm font-semibold">días laborables</span>
        </p>
        <p className="mt-1 text-sm font-medium">{range}</p>
        <p className="text-xs text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}

export default function InfoPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-5" data-testid="info-page">
      <PageHeader title="Información" description="Criterios de la empresa sobre la planificación y el disfrute de las vacaciones." />

      <div className="rounded-lg bg-brand-gradient p-5 text-white shadow-sm">
        <Badge className="mb-3 border-white/30 bg-white/15 text-white hover:bg-white/15">Desde el 1 de enero de 2027</Badge>
        <p className="text-sm leading-relaxed text-white/90">
          Con el objetivo de facilitar la planificación del trabajo, favorecer la conciliación y garantizar que todas las personas trabajadoras
          puedan disfrutar de sus vacaciones de forma ordenada, la empresa comunica los siguientes criterios de regularización y planificación:
        </p>
      </div>

      <Point n={1} title="Planificación mínima de las vacaciones" icon={CalendarRange}>
        <p>
          Para distribuir los periodos de descanso a lo largo del año y organizar adecuadamente la actividad, se solicita a la persona trabajadora
          que planifique como mínimo:
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          <Period icon={Sun} range="Del 20 de julio al 5 de septiembre" label="Verano" />
          <Period icon={Snowflake} range="Del 20 de diciembre al 10 de enero" label="Navidad" />
        </div>
        <p>
          Las fechas concretas se propondrán y coordinarán con la empresa, teniendo en cuenta las necesidades organizativas, la cobertura de los
          equipos y las preferencias de cada persona. La planificación se realizará de común acuerdo.
        </p>
      </Point>

      <Point n={2} title="Criterio general de no acumulación" icon={Hourglass}>
        <p>
          Como criterio general, las vacaciones deberán disfrutarse dentro del año natural al que correspondan y no se acumularán automáticamente
          para ejercicios posteriores.
        </p>
        <div className="rounded-md border-l-4 border-brand bg-brand-soft p-4">
          <p>
            No obstante, con carácter excepcional y de buena voluntad, la empresa permitirá a la persona trabajadora disfrutar de un{' '}
            <strong>máximo de cinco (5) días laborables</strong> de vacaciones pendientes del año anterior en el año siguiente y siempre{' '}
            <strong>antes del 28 de febrero</strong>.
          </p>
        </div>
        <p>Cualquier otro día de vacaciones adicional pendiente del año anterior se entenderá por disfrutado.</p>
      </Point>

      <Point n={3} title="Solicitud y aprobación de fechas" icon={CalendarCheck}>
        <p>
          La persona trabajadora deberá comunicar sus propuestas de fechas con antelación suficiente para permitir la coordinación interna. La
          empresa confirmará el calendario individual de vacaciones conforme al procedimiento habitual.
        </p>
      </Point>
    </div>
  );
}
