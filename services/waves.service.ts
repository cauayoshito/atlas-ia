import { createClient } from "@/lib/supabase/server";
import type {
  EventMarker,
  PhaseSummary,
  WaveDataPoint,
  WavePhase,
} from "@/types/atlas";

interface WaveRow {
  month: string;
  value: number;
  phase: number;
}

interface EventRow {
  id: number;
  month: string;
  label: string;
  description: string;
  category: string;
  phase: number;
  is_primary: boolean;
}

export async function getWaveTimeline(): Promise<WaveDataPoint[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("waves")
    .select("month, value, phase")
    .order("month", { ascending: true });

  if (error) throw new Error(`waves.service: ${error.message}`);
  return (data as WaveRow[]).map((r) => ({
    month: r.month,
    value: Number(r.value),
    phase: r.phase as WavePhase,
  }));
}

export async function getEventMarkers(): Promise<EventMarker[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("wave_events")
    .select("id, month, label, description, category, phase, is_primary")
    .order("month", { ascending: true })
    .order("id", { ascending: true });

  if (error) throw new Error(`waves.service: ${error.message}`);
  return (data as EventRow[]).map((r) => ({
    id: r.id,
    month: r.month,
    label: r.label,
    description: r.description,
    category: r.category,
    phase: r.phase as WavePhase,
    isPrimary: r.is_primary,
  }));
}

// Curated phase narrative — broader than any single model/company.
const PHASE_META: Record<WavePhase, { name: string; summary: string }> = {
  1: {
    name: "Descoberta",
    summary:
      "O primeiro contato em massa com a IA generativa. A novidade vira fenômeno cultural.",
  },
  2: {
    name: "Expansão criativa e aberta",
    summary:
      "Texto, imagem e código avançam juntos — e os modelos abertos democratizam o acesso.",
  },
  3: {
    name: "Multimodalidade",
    summary:
      "Voz, vídeo e raciocínio se integram; a IA passa a ver, ouvir e responder em tempo real.",
  },
  4: {
    name: "Agentes e baixo custo",
    summary:
      "Modelos baratos e abertos somados a agentes autônomos levam a IA para a execução de tarefas.",
  },
};

/** Aggregates the timeline + milestones into the 4 narrative phases. */
export async function getPhases(): Promise<PhaseSummary[]> {
  const [timeline, events] = await Promise.all([
    getWaveTimeline(),
    getEventMarkers(),
  ]);

  const phases: WavePhase[] = [1, 2, 3, 4];
  return phases.map((phase) => {
    const pts = timeline
      .filter((p) => p.phase === phase)
      .sort((a, b) => a.month.localeCompare(b.month));
    const first = pts[0];
    const last = pts[pts.length - 1];
    const avg = pts.reduce((s, p) => s + p.value, 0) / (pts.length || 1);

    const phaseEvents = events.filter((e) => e.phase === phase);
    const trigger = phaseEvents.find((e) => e.isPrimary) ?? phaseEvents[0];
    const meta = PHASE_META[phase];

    return {
      phase,
      name: meta.name,
      periodStart: first?.month ?? "",
      periodEnd: last?.month ?? "",
      triggerLabel: trigger?.label ?? "",
      triggerDescription: meta.summary,
      milestones: phaseEvents.map((e) => ({
        label: e.label,
        category: e.category,
      })),
      avgInterest: Math.round(avg * 10) / 10,
      searchLift:
        first && last ? Math.round((last.value - first.value) * 10) / 10 : 0,
    };
  });
}
