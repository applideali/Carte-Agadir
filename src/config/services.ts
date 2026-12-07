import raw from "../../config/services.json"

export interface ServiceDef { id: string; messageKey: string }

/** Identifiants de services d'hotel (config/services.json), jamais de liste en dur dans le code. */
export const SERVICE_DEFS = (raw as { services: ServiceDef[] }).services
const byId = new Map(SERVICE_DEFS.map((s) => [s.id, s]))
export const serviceDef = (id: string): ServiceDef | undefined => byId.get(id)
