"use client";

import { useState } from 'react';
import { Plus, Edit, Trash2, CalendarDays, MoreHorizontal, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useToast } from '@/components/ui/use-toast';
import { useConfirm } from '@/components/ui/confirm-provider';
import { useAppSelector } from '@/store/hooks';
import { Holiday } from '@/types/organization.types';
import { formatDateOnlyRange } from '@/lib/dateUtils';
import { HolidayFormDialog } from '@/components/holidays/HolidayFormDialog';
import { HolidayPager, holidayTotalPages, useHolidayPage } from '@/components/holidays/HolidayPager';
import { GlobalHolidayActions, GlobalHolidayBadges } from '@/components/holidays/GlobalHolidayActions';

export function HolidaysTab() {
  const confirm = useConfirm();
  const { toast } = useToast();

  const {
    holidays: apiHolidays,
    holidaysLoading,
    holidaysTotal,
    holidaysError,
  } = useAppSelector((state) => state.organization);

  const { page: holidayPage, setPage: setHolidayPage, removeHoliday } = useHolidayPage();

  // Holiday state
  const [showHolidayModal, setShowHolidayModal] = useState(false);
  const [editingHoliday, setEditingHoliday] = useState<Holiday | null>(null);

  const handleOpenHolidayModal = (holiday?: Holiday) => {
    setEditingHoliday(holiday ?? null);
    setShowHolidayModal(true);
  };

  const handleDeleteHoliday = async (holidayId: number) => {
    if (!(await confirm({ title: 'Delete this holiday?', description: 'This cannot be undone.', confirmLabel: 'Delete holiday' }))) return;
    try {
      await removeHoliday(holidayId);
      toast({ title: 'Holiday Deleted', description: 'Holiday has been removed.' });
    } catch (error) {
      toast({ title: 'Error', description: error instanceof Error ? error.message : 'Failed to delete holiday', variant: 'destructive' });
    }
  };

  return (
    <>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarDays className="w-5 h-5" />
                Public Holidays
              </CardTitle>
              <CardDescription>Manage company holidays that apply to all employees</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="flex justify-end">
                  <Button onClick={() => handleOpenHolidayModal()}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Holiday
                  </Button>
                </div>

                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Holiday Name</TableHead>
                        <TableHead>Dates</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Recurring</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {holidaysLoading ? (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center py-8">
                            <div className="flex items-center justify-center gap-2">
                              <Loader2 className="w-4 h-4 animate-spin" />
                              Loading holidays...
                            </div>
                          </TableCell>
                        </TableRow>
                      ) : holidaysError ? (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">Could not load holidays</TableCell>
                        </TableRow>
                      ) : apiHolidays.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center py-8">
                            <div className="flex flex-col items-center gap-2">
                              <CalendarDays className="w-8 h-8 text-muted-foreground" />
                              <p className="text-muted-foreground">No holidays found</p>
                              <p className="text-sm text-muted-foreground">Add your first public holiday</p>
                            </div>
                          </TableCell>
                        </TableRow>
                      ) : (
                        apiHolidays.map((holiday) => (
                          <TableRow key={holiday.id}>
                            <TableCell className="font-medium">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center">
                                  <CalendarDays className="w-4 h-4 text-primary" />
                                </div>
                                <span>
                                  {holiday.name}
                                  {holiday.organization_id === null && <GlobalHolidayBadges holiday={holiday} />}
                                </span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline">
                                {formatDateOnlyRange(holiday.date, holiday.end_date)}
                              </Badge>
                            </TableCell>
                            <TableCell className="max-w-xs truncate">{holiday.description || '-'}</TableCell>
                            <TableCell>
                              <Badge variant={holiday.is_recurring ? 'default' : 'secondary'}>
                                {holiday.is_recurring ? 'Yes' : 'No'}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              {holiday.organization_id === null ? (
                                <GlobalHolidayActions holiday={holiday} />
                              ) : (
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button aria-label={`Actions for ${holiday.name}`} variant="ghost" className="h-8 w-8 p-0">
                                    <MoreHorizontal className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem onClick={() => handleOpenHolidayModal(holiday)}>
                                    <Edit className="mr-2 h-4 w-4" />
                                    Edit Holiday
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    onClick={() => handleDeleteHoliday(holiday.id)}
                                    className="text-red-600"
                                  >
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Delete Holiday
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                              )}
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
                {!holidaysLoading && apiHolidays.length > 0 && (
                  <HolidayPager page={holidayPage} totalPages={holidayTotalPages(holidaysTotal)} onPageChange={setHolidayPage} />
                )}
              </div>
            </CardContent>
          </Card>

      <HolidayFormDialog open={showHolidayModal} holiday={editingHoliday} onOpenChange={setShowHolidayModal} page={holidayPage} />
    </>
  );
}
