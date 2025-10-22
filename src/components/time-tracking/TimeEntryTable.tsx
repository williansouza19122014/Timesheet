import { ChevronDown, ChevronUp } from "lucide-react";
import ProjectAllocation from "./ProjectAllocation";
import type { Client } from "@/types/clients";
import type {
  ProjectAllocationFormData,
  TimeEntryAllocationState,
  TimeEntryMap,
  TimeEntryState,
} from "@/hooks/useTimeEntries";
import { toDateKey } from "@/utils/date";

interface TimeEntryTableProps {
  days: Date[];
  entries: TimeEntryMap;
  expandedDay: number | null;
  onToggleExpand: (index: number) => void;
  diasSemana: string[];
  formatDate: (date: Date) => string;
  clients: Client[];
  onAllocateProject: (date: Date, allocation: ProjectAllocationFormData) => Promise<void> | void;
}

const EMPTY_DAY_ENTRY: TimeEntryState = {
  entrada1: "",
  saida1: "",
  entrada2: "",
  saida2: "",
  entrada3: "",
  saida3: "",
  totalHoras: "00:00",
  allocations: [],
};

const formatDecimalHours = (value: number) => {
  if (!value || Number.isNaN(value)) {
    return "00:00";
  }
  const totalMinutes = Math.round(value * 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = Math.max(totalMinutes - hours * 60, 0);
  return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}`;
};

const buildAllocationSummary = (allocations: TimeEntryAllocationState[]) =>
  allocations.map((allocation) => ({
    id: allocation.id,
    projectId: allocation.projectId,
    projectName: allocation.projectName,
    hoursLabel: formatDecimalHours(allocation.hours),
  }));

const getRowTone = (date: Date, entry: TimeEntryState) => {
  const base = "transition-colors hover:bg-slate-100/60 dark:hover:bg-slate-800/70";
  const isWeekend = date.getDay() === 0 || date.getDay() === 6;

  if (isWeekend) {
    return `${base} bg-slate-50 dark:bg-slate-800/40`;
  }

  const [hours = 0, minutes = 0] = (entry.totalHoras || "00:00").split(":").map(Number);
  const totalWorkMinutes = hours * 60 + minutes;
  const allocatedMinutes =
    entry.allocations.reduce((sum, allocation) => sum + Math.round(allocation.hours * 60), 0) ?? 0;

  if (totalWorkMinutes === 0) {
    return base;
  }

  if (allocatedMinutes >= totalWorkMinutes) {
    return `${base} bg-emerald-500/10 dark:bg-emerald-500/15`;
  }

  return `${base} bg-rose-500/10 dark:bg-rose-500/15`;
};

const formatTimeForDisplay = (value?: string) => {
  if (!value) {
    return { display: "--:--", period: "" };
  }

  const [rawHours, rawMinutes] = value.split(":").map(Number);
  if (Number.isNaN(rawHours) || Number.isNaN(rawMinutes)) {
    return { display: value, period: "" };
  }

  const period = rawHours >= 12 ? "PM" : "AM";
  const hours12 = rawHours % 12 === 0 ? 12 : rawHours % 12;
  const display = `${hours12.toString().padStart(2, "0")}:${rawMinutes
    .toString()
    .padStart(2, "0")}`;
  return { display, period };
};

const TimeEntryTable = ({
  days,
  entries,
  expandedDay,
  onToggleExpand,
  diasSemana,
  formatDate,
  clients,
  onAllocateProject,
}: TimeEntryTableProps) => {
  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="overflow-x-auto">
        <table className="w-full table-fixed text-slate-700 dark:text-slate-200">
          <thead>
            <tr className="border-b bg-slate-50/80 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
              <th className="w-[180px] py-3 px-4 text-left">Dia</th>
              <th className="w-[110px] py-3 px-2 text-center">Entrada 1</th>
              <th className="w-[110px] py-3 px-2 text-center">Saida 1</th>
              <th className="w-[110px] py-3 px-2 text-center">Entrada 2</th>
              <th className="w-[110px] py-3 px-2 text-center">Saida 2</th>
              <th className="w-[110px] py-3 px-2 text-center">Entrada 3</th>
              <th className="w-[110px] py-3 px-2 text-center">Saida 3</th>
              <th className="w-[120px] py-3 px-4 text-center">Total</th>
              <th className="w-10" />
            </tr>
          </thead>
          <tbody className="text-sm">
            {days.flatMap((date, index) => {
              const dateKey = toDateKey(date);
              const entry = entries[dateKey] ?? EMPTY_DAY_ENTRY;
              const allocationSummary = buildAllocationSummary(entry.allocations);
              const totalAllocated = entry.allocations.reduce(
                (acc, allocation) => acc + allocation.hours,
                0
              );
              const allocatedHoursLabel = formatDecimalHours(totalAllocated);

              const timeFields: Array<
                "entrada1" | "saida1" | "entrada2" | "saida2" | "entrada3" | "saida3"
              > = ["entrada1", "saida1", "entrada2", "saida2", "entrada3", "saida3"];

              const rows = [
                <tr key={`${dateKey}-main`} className={getRowTone(date, entry)}>
                  <td className="py-2 px-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {diasSemana[date.getDay()]}
                      </span>
                      <span className="text-xs font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">
                        {formatDate(date)}
                      </span>
                    </div>
                  </td>
                  {timeFields.map((field) => {
                    const formatted = formatTimeForDisplay(entry[field]);
                    return (
                      <td key={`${dateKey}-${field}`} className="py-2 px-2 text-center">
                        <div className="inline-flex items-baseline gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-sm font-medium text-slate-700 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
                          <span>{formatted.display}</span>
                          {formatted.period ? (
                            <span className="text-[11px] uppercase text-slate-400 dark:text-slate-500">
                              {formatted.period}
                            </span>
                          ) : null}
                        </div>
                      </td>
                    );
                  })}
                  <td className="py-2 px-4 text-center">
                    <div className="inline-flex flex-col items-center justify-center rounded-lg border border-slate-200 bg-white px-3 py-1 text-sm font-semibold text-slate-900 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
                      <span>{entry.totalHoras || "--:--"}</span>
                      <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        {allocatedHoursLabel}
                      </span>
                    </div>
                  </td>
                  <td className="py-2 px-2 text-center">
                    <button
                      type="button"
                      onClick={() => onToggleExpand(index)}
                      className="rounded-lg border border-transparent p-2 transition-colors hover:border-slate-200 hover:bg-slate-100 dark:hover:border-slate-700 dark:hover:bg-slate-800"
                      aria-label={expandedDay === index ? "Ocultar detalhes" : "Ver detalhes"}
                    >
                      {expandedDay === index ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </button>
                  </td>
                </tr>,
              ];

              if (expandedDay === index) {
                rows.push(
                  <tr key={`${dateKey}-details`} className="bg-slate-50/70 dark:bg-slate-900/60">
                    <td colSpan={9} className="py-5 px-6">
                      <ProjectAllocation
                        clients={clients}
                        date={date}
                        onAddProject={(allocation) => onAllocateProject(date, allocation)}
                        totalHours={entry.totalHoras || "00:00"}
                        allocatedHours={allocatedHoursLabel}
                        allocations={allocationSummary}
                      />
                    </td>
                  </tr>
                );
              }

              return rows;
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TimeEntryTable;
