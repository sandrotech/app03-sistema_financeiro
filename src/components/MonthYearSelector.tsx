import { ChevronLeft, ChevronRight } from 'lucide-react';

interface MonthYearSelectorProps {
  month: number;
  year: number;
  onChange: (month: number, year: number) => void;
}

export function MonthYearSelector({ month, year, onChange }: MonthYearSelectorProps) {
  const months = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  const handlePrevious = () => {
    if (month === 0) {
      onChange(11, year - 1);
    } else {
      onChange(month - 1, year);
    }
  };

  const handleNext = () => {
    if (month === 11) {
      onChange(0, year + 1);
    } else {
      onChange(month + 1, year);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={handlePrevious}
        className="p-2 rounded-[var(--radius-sm)] hover:bg-white/50 transition-colors"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>
      
      <div className="px-4 py-2 rounded-[var(--radius-sm)] bg-white/50 border border-[var(--glass-stroke)] min-w-[180px] text-center">
        <span style={{ color: 'var(--fg-primary)' }}>
          {months[month]} {year}
        </span>
      </div>

      <button
        onClick={handleNext}
        className="p-2 rounded-[var(--radius-sm)] hover:bg-white/50 transition-colors"
      >
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
}
