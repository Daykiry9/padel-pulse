'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { FormField } from '@/components/ui/form-field';
import { celebrate } from '@/lib/celebrate';
import { registerToTournament } from '@/lib/tournament-actions';

interface TeamOption {
  id: string;
  name: string;
}

interface Props {
  tournamentId: string;
  mode: 'team' | 'adhoc' | 'individual';
  teams?: TeamOption[];
  label?: string;
}

/**
 * Botón de inscripción a torneo. 3 modalidades:
 *   - individual: directo (Tier 2)
 *   - team: dropdown con tus equipos registrados
 *   - adhoc: input con nombre de compañero para pareja efímera
 */
export function RegisterButton({ tournamentId, mode, teams, label }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | undefined>();
  const [open, setOpen] = useState(false);

  function submit(formData: FormData) {
    setError(undefined);
    // El confeti sale del boton que se toco.
    const rect = (document.activeElement as HTMLElement | null)?.getBoundingClientRect();
    startTransition(async () => {
      const res = await registerToTournament(formData);
      if (!res.ok) {
        setError(res.error ?? 'Error al inscribir');
        return;
      }
      celebrate(rect ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 } : undefined);
      router.refresh();
    });
  }

  if (mode === 'individual') {
    return (
      <div className="space-y-2">
        <Button
          variant="crown"
          disabled={isPending}
          onClick={() => {
            const fd = new FormData();
            fd.set('tournament_id', tournamentId);
            fd.set('modality', 'individual');
            submit(fd);
          }}
        >
          {isPending ? 'Inscribiendo…' : (label ?? 'Inscribirme')}
        </Button>
        {error && (
          <p key={error} role="alert" className="stagger-fade-in text-destructive text-xs">
            {error}
          </p>
        )}
      </div>
    );
  }

  if (!open) {
    return (
      <Button variant="crown" onClick={() => setOpen(true)}>
        {label ?? (mode === 'team' ? 'Inscribir equipo' : 'Inscribirme con compañero')}
      </Button>
    );
  }

  return (
    <form
      className="stagger-fade-in max-w-sm space-y-3"
      action={(fd) => {
        fd.set('tournament_id', tournamentId);
        fd.set('modality', mode);
        submit(fd);
      }}
    >
      {mode === 'team' ? (
        <FormField label="Tu equipo" error={error}>
          <Select name="team_id" defaultValue={teams![0]?.id} required>
            {teams!.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </Select>
        </FormField>
      ) : (
        <FormField
          label="Compañero"
          hint="Nombre exacto con el que se registró en PadelKing. La pareja solo aplica a este torneo."
          error={error}
        >
          <Input name="partner_search" required placeholder="Ej: Andrés Mejía" />
        </FormField>
      )}
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button type="submit" variant="crown" disabled={isPending} size="lg">
          {isPending ? 'Inscribiendo…' : 'Confirmar inscripción'}
        </Button>
        <Button type="button" variant="outline" size="lg" onClick={() => setOpen(false)}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}
