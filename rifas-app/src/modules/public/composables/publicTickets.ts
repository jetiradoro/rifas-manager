import type { TicketStatus } from 'src/modules/tickets/constants/ticket-status';

/** Ticket público: solo número y estado. */
export interface PublicTicket {
  number: number;
  status: TicketStatus;
}

/**
 * Sincroniza la lista local con los datos del servidor modificando en sitio.
 * Solo cambia el estado de los tickets que difieren y añade/quita los que
 * aparecen o desaparecen, para que Vue parchee el DOM sin recrear la lista.
 * @param local Lista reactiva actual (se modifica)
 * @param remote Tickets recibidos del servidor, ordenados por número
 * @returns true si hubo algún cambio
 */
export function syncTickets(local: PublicTicket[], remote: PublicTicket[]): boolean {
  let changed = false;
  const byNumber = new Map(local.map((t) => [t.number, t]));
  const remoteNumbers = new Set(remote.map((t) => t.number));

  for (const incoming of remote) {
    const existing = byNumber.get(incoming.number);
    if (!existing) {
      local.push({ ...incoming });
      changed = true;
    } else if (existing.status !== incoming.status) {
      existing.status = incoming.status;
      changed = true;
    }
  }

  for (let i = local.length - 1; i >= 0; i--) {
    if (!remoteNumbers.has(local[i]!.number)) {
      local.splice(i, 1);
      changed = true;
    }
  }

  if (changed) local.sort((a, b) => a.number - b.number);
  return changed;
}

/**
 * Filtra tickets por texto (coincidencia parcial del número) y estado.
 * @param tickets Lista de tickets
 * @param search Texto del buscador
 * @param status Estado seleccionado o null para todos
 * @returns Tickets que cumplen ambos filtros
 */
export function filterTickets(
  tickets: PublicTicket[],
  search: string,
  status: TicketStatus | null,
): PublicTicket[] {
  const term = search.trim();
  return tickets.filter(
    (t) => (!status || t.status === status) && (!term || String(t.number).includes(term)),
  );
}
