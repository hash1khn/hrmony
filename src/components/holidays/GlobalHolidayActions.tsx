"use client";

import React from 'react';
import { Ban, CheckCircle2, MoreHorizontal } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useToast } from '@/components/ui/use-toast';
import { useAppDispatch } from '@/store/hooks';
import { excludeGlobalHoliday, includeGlobalHoliday } from '@/store/slices/organizationSlice';
import type { Holiday } from '@/types/organization.types';

export function GlobalHolidayBadges({ holiday }: { holiday: Holiday }) {
  return (
    <>
      <Badge variant="secondary" className="ml-2">Global</Badge>
      {holiday.excluded && <Badge variant="outline" className="ml-2">Excluded</Badge>}
    </>
  );
}

export function GlobalHolidayActions({ holiday }: { holiday: Holiday }) {
  const { toast } = useToast();
  const dispatch = useAppDispatch();
  const excluded = !!holiday.excluded;

  const toggle = async () => {
    const thunk = excluded ? includeGlobalHoliday : excludeGlobalHoliday;
    const result = await dispatch(thunk(holiday.id));
    if (thunk.rejected.match(result)) {
      toast({
        title: 'Error',
        description: (result.payload as string) ?? 'Failed to update holiday',
        variant: 'destructive',
      });
      return;
    }
    toast({
      title: excluded ? 'Holiday Included' : 'Holiday Excluded',
      description: excluded
        ? `${holiday.name} applies to your organization again.`
        : `${holiday.name} no longer applies to your organization.`,
    });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-8 w-8 p-0" aria-label={`Actions for ${holiday.name}`}>
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Actions</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={toggle}>
          {excluded ? <CheckCircle2 className="mr-2 h-4 w-4" /> : <Ban className="mr-2 h-4 w-4" />}
          {excluded ? 'Include again' : 'Exclude for my organization'}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
