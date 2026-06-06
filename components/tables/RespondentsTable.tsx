"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import type {
  AgeBracket,
  GrowthSector,
  SurveyRespondent,
  UsageFrequency,
} from "@/types/atlas";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { AGE_LABELS } from "@/lib/constants";

const PAGE_SIZE = 10;
const ALL = "Todos";

interface RespondentsTableProps {
  data: SurveyRespondent[];
}

function uniqueSorted<T extends string>(values: T[]): T[] {
  return Array.from(new Set(values)).sort();
}

export function RespondentsTable({ data }: RespondentsTableProps) {
  const [query, setQuery] = useState("");
  const [age, setAge] = useState<string>(ALL);
  const [freq, setFreq] = useState<string>(ALL);
  const [sector, setSector] = useState<string>(ALL);
  const [page, setPage] = useState(0);

  const ageOptions = useMemo(
    () => uniqueSorted(data.map((r) => r.ageBracket)),
    [data]
  );
  const freqOptions = useMemo(
    () => uniqueSorted(data.map((r) => r.frequency)),
    [data]
  );
  const sectorOptions = useMemo(
    () => uniqueSorted(data.map((r) => r.growthSector)),
    [data]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.filter(
      (r) =>
        (age === ALL || r.ageBracket === age) &&
        (freq === ALL || r.frequency === freq) &&
        (sector === ALL || r.growthSector === sector) &&
        (q === "" ||
          r.name.toLowerCase().includes(q) ||
          r.occupation.toLowerCase().includes(q) ||
          r.location.toLowerCase().includes(q))
    );
  }, [data, query, age, freq, sector]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pageCount - 1);
  const rows = filtered.slice(
    current * PAGE_SIZE,
    current * PAGE_SIZE + PAGE_SIZE
  );

  function onFilter(setter: (v: string) => void) {
    return (e: React.ChangeEvent<HTMLSelectElement>) => {
      setter(e.target.value);
      setPage(0);
    };
  }

  return (
    <div className="space-y-4">
      {/* Search + filters */}
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex flex-1 flex-col gap-1 text-xs text-muted">
          Buscar
          <div className="relative">
            <Search
              size={14}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(0);
              }}
              placeholder="Nome, profissão ou cidade…"
              className="h-9 w-full min-w-[180px] rounded-lg border border-border bg-surface pl-8 pr-3 text-sm text-text outline-none transition-colors placeholder:text-muted/60 focus:border-violet-600"
            />
          </div>
        </label>
        <FilterSelect
          label="Faixa etária"
          value={age}
          options={ageOptions}
          onChange={onFilter(setAge)}
          render={(o) => AGE_LABELS[o as AgeBracket] ?? o}
        />
        <FilterSelect
          label="Frequência"
          value={freq}
          options={freqOptions}
          onChange={onFilter(setFreq)}
        />
        <FilterSelect
          label="Setor"
          value={sector}
          options={sectorOptions}
          onChange={onFilter(setSector)}
        />
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full min-w-[600px] text-sm">
          <thead className="bg-surface2 text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-4 py-3 text-left font-medium">Nome</th>
              <th className="px-4 py-3 text-left font-medium">Faixa etária</th>
              <th className="px-4 py-3 text-left font-medium">Frequência</th>
              <th className="px-4 py-3 text-center font-medium">Impacto</th>
              <th className="px-4 py-3 text-left font-medium">Setor</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((r) => (
              <tr key={r.id} className="bg-surface hover:bg-surface2/50">
                <td className="px-4 py-3 text-text">{r.name}</td>
                <td className="px-4 py-3">
                  <Badge variant="age">
                    {AGE_LABELS[r.ageBracket as AgeBracket] ?? r.ageBracket}
                  </Badge>
                </td>
                <td className="px-4 py-3">
                  <Badge variant="frequency">
                    {r.frequency as UsageFrequency}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-center font-medium text-text">
                  {r.productivityImpact}
                </td>
                <td className="px-4 py-3 text-muted">
                  {r.growthSector as GrowthSector}
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-8 text-center text-sm text-muted"
                >
                  Nenhum respondente com esses filtros.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between text-xs text-muted">
        <span>
          {filtered.length} respondente{filtered.length === 1 ? "" : "s"}
        </span>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            disabled={current === 0}
            onClick={() => setPage((p) => Math.max(0, p - 1))}
          >
            <ChevronLeft size={14} />
          </Button>
          <span>
            {current + 1} / {pageCount}
          </span>
          <Button
            variant="ghost"
            size="sm"
            disabled={current >= pageCount - 1}
            onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
          >
            <ChevronRight size={14} />
          </Button>
        </div>
      </div>
    </div>
  );
}

interface FilterSelectProps {
  label: string;
  value: string;
  options: string[];
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  render?: (option: string) => string;
}

function FilterSelect({
  label,
  value,
  options,
  onChange,
  render,
}: FilterSelectProps) {
  return (
    <label className="flex flex-col gap-1 text-xs text-muted">
      {label}
      <select
        value={value}
        onChange={onChange}
        className="h-9 rounded-lg border border-border bg-surface px-3 text-sm text-text outline-none focus:border-violet-600"
      >
        <option value={ALL}>Todos</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {render ? render(o) : o}
          </option>
        ))}
      </select>
    </label>
  );
}
