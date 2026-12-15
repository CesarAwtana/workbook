import a01 from "./01.json";
import a02 from "./02.json";
import a03 from "./03.json";
import a04 from "./04.json";
import a05 from "./05.json";
import a06 from "./06.json";
import a07 from "./07.json";
import a08 from "./08.json";
import a09 from "./09.json";
import a10 from "./10.json";
import a11 from "./11.json";
import a12 from "./12.json";
import a13 from "./13.json";
import a14 from "./14.json";
import a15 from "./15.json";
import aP30 from "./P30.json";
import { ACTIVITY_IDS, type ActivityDef, type ActivityId } from "./types";

export * from "./types";

const ALL = [a01, a02, a03, a04, a05, a06, a07, a08, a09, a10, a11, a12, a13, a14, aP30, a15] as unknown as ActivityDef[];

/** Actividades en el orden del libro (P30 va después de la 14). */
export const activities: ActivityDef[] = ACTIVITY_IDS.map((id) => {
  const def = ALL.find((a) => a.id === id);
  if (!def) throw new Error(`Falta la configuración de la actividad ${id}`);
  return def;
});

export function getActivity(id: string | undefined): ActivityDef | undefined {
  if (!id) return undefined;
  return activities.find((a) => a.id === id.toUpperCase());
}

export function isActivityId(id: string): id is ActivityId {
  return (ACTIVITY_IDS as readonly string[]).includes(id);
}

/** Actividades con plantilla descargable en el anexo (A–H). */
export const annexActivities = activities.filter((a) => a.annex);

export function activityPath(a: ActivityDef): string {
  return a.route;
}
