'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, ChevronsUpDown, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { apiClient } from '@/lib/api';
import { cn } from '@/lib/utils';

export interface ManagerOption {
  id: number;
  name: string;
  position?: string;
}

interface Props {
  id?: string;
  /** The employee being edited: never offered as their own manager. */
  employeeId: number;
  value: ManagerOption | null;
  onChange: (value: ManagerOption | null) => void;
  disabled?: boolean;
}

const ENDED = ['resigned', 'terminated'];
const PAGE = 20;

interface SearchRow {
  user_id: number;
  position?: string | null;
  employment_status?: string;
  users_employees_user_idTousers?: { first_name?: string | null; last_name?: string | null };
}

const toOption = (row: SearchRow): ManagerOption => {
  const user = row.users_employees_user_idTousers ?? {};
  return {
    id: row.user_id,
    name: `${user.first_name ?? ''} ${user.last_name ?? ''}`.trim() || `Employee #${row.user_id}`,
    position: row.position ?? undefined,
  };
};

/**
 * Searchable manager select. Searches the organization's employees on the
 * server, so it works past the first page. Reporting-line loops are refused by
 * the API; this only hides the employee themselves and ended employees.
 */
export default function ManagerPicker({ id, employeeId, value, onChange, disabled }: Props) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [options, setOptions] = useState<ManagerOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const requestRef = useRef(0);

  useEffect(() => {
    if (!open) return;
    const request = ++requestRef.current;
    const timer = setTimeout(async () => {
      setLoading(true);
      setFailed(false);
      try {
        const response = await apiClient.searchEmployees({
          page: 1,
          limit: PAGE,
          search: search.trim() || undefined,
        });
        if (request !== requestRef.current) return;
        const rows = (response.data?.items ?? []) as SearchRow[];
        setOptions(
          rows
            .filter((row) => row.user_id !== employeeId && !ENDED.includes(row.employment_status ?? ''))
            .map(toOption),
        );
      } catch {
        if (request !== requestRef.current) return;
        setOptions([]);
        setFailed(true);
      } finally {
        if (request === requestRef.current) setLoading(false);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [open, search, employeeId]);

  const select = (option: ManagerOption | null) => {
    onChange(option);
    setOpen(false);
    setSearch('');
  };

  return (
    <div className="flex gap-2">
      {/* modal: lets the list scroll while it sits on top of the edit dialog */}
      <Popover open={open} onOpenChange={setOpen} modal>
        <PopoverTrigger asChild>
          <Button
            id={id}
            type="button"
            variant="outline"
            role="combobox"
            aria-expanded={open}
            disabled={disabled}
            className="w-full justify-between font-normal"
          >
            <span className={cn('truncate', !value && 'text-muted-foreground')}>
              {value ? value.name : 'No manager'}
            </span>
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
          <Command shouldFilter={false}>
            <CommandInput placeholder="Search by name or position" value={search} onValueChange={setSearch} />
            <CommandList>
              {loading && <div className="py-6 text-center text-sm text-muted-foreground">Searching…</div>}
              {!loading && failed && (
                <div className="py-6 text-center text-sm text-destructive">Employees could not be loaded.</div>
              )}
              {!loading && !failed && <CommandEmpty>No matching employees.</CommandEmpty>}
              {!loading && !failed && options.length > 0 && (
                <CommandGroup>
                  {options.map((option) => (
                    <CommandItem key={option.id} value={String(option.id)} onSelect={() => select(option)}>
                      <Check className={cn('mr-2 h-4 w-4', value?.id === option.id ? 'opacity-100' : 'opacity-0')} />
                      <span className="truncate">{option.name}</span>
                      {option.position && (
                        <span className="ml-auto pl-2 truncate text-xs text-muted-foreground">{option.position}</span>
                      )}
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      {value && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Remove manager"
          disabled={disabled}
          onClick={() => select(null)}
        >
          <X className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}
