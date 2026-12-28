"use client";

import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Save, Calendar, MoreHorizontal, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useToast } from '@/components/ui/use-toast';
import { useConfirm } from '@/components/ui/confirm-provider';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  fetchOrgEvents,
  createOrgEvent as createOrgEventThunk,
  updateOrgEvent as updateOrgEventThunk,
  deleteOrgEvent as deleteOrgEventThunk } from '@/store/slices/organizationSlice';
import { OrgCalendarEvent } from '@/types/organization.types';
import {
  EMPTY_ORG_EVENT_FORM,
  OrgEventForm,
  orgEventEndDateError,
  orgEventFormFrom,
  toCreateOrgEventDto,
  toUpdateOrgEventDto } from '@/lib/orgEventForm';
import { toErrorMessage } from '@/lib/utils';
import { ErrorState } from "@/components/ui/data-states";

export function CalendarEventsTab() {
  const confirm = useConfirm();
  const { toast } = useToast();
  const dispatch = useAppDispatch();

  const {
    orgEvents: apiOrgEvents,
    orgEventsLoading,
    orgEventsError,
  } = useAppSelector((state) => state.organization);

  useEffect(() => {
    dispatch(fetchOrgEvents());
  }, [dispatch]);

  // Org event state
  const [showOrgEventModal, setShowOrgEventModal] = useState(false);
  const [editingOrgEvent, setEditingOrgEvent] = useState<OrgCalendarEvent | null>(null);
  const [orgEventSaving, setOrgEventSaving] = useState(false);
  const [orgEventForm, setOrgEventForm] = useState<OrgEventForm>(EMPTY_ORG_EVENT_FORM);
  const orgEventDateError = orgEventEndDateError(orgEventForm);

  const handleOpenOrgEventModal = (event?: OrgCalendarEvent) => {
    if (event) {
      setEditingOrgEvent(event);
      setOrgEventForm(orgEventFormFrom(event));
    } else {
      setEditingOrgEvent(null);
      setOrgEventForm(EMPTY_ORG_EVENT_FORM);
    }
    setShowOrgEventModal(true);
  };

  const handleSaveOrgEvent = async () => {
    if (!orgEventForm.title.trim() || !orgEventForm.start_date) {
      toast({ title: 'Error', description: 'Title and start date are required.', variant: 'destructive' });
      return;
    }
    if (orgEventDateError) return;
    setOrgEventSaving(true);
    try {
      if (editingOrgEvent) {
        await dispatch(
          updateOrgEventThunk({ id: editingOrgEvent.id, data: toUpdateOrgEventDto(orgEventForm, editingOrgEvent) }),
        ).unwrap();
        toast({ title: 'Event Updated', description: `${orgEventForm.title} has been updated.` });
      } else {
        await dispatch(createOrgEventThunk(toCreateOrgEventDto(orgEventForm))).unwrap();
        toast({ title: 'Event Created', description: `${orgEventForm.title} has been created.` });
      }
      setShowOrgEventModal(false);
    } catch (error) {
      toast({ title: 'Error', description: toErrorMessage(error, 'Failed to save event'), variant: 'destructive' });
    } finally {
      setOrgEventSaving(false);
    }
  };

  const handleDeleteOrgEvent = async (id: number) => {
    if (!(await confirm({ title: 'Delete this event?', description: 'It is removed from the calendar for everyone. This cannot be undone.', confirmLabel: 'Delete event' }))) return;
    try {
      const result = await dispatch(deleteOrgEventThunk(id));
      if (deleteOrgEventThunk.rejected.match(result)) throw new Error(result.payload as string);
      toast({ title: 'Event Deleted', description: 'Calendar event has been removed.' });
    } catch (error) {
      toast({ title: 'Error', description: error instanceof Error ? error.message : 'Failed to delete event', variant: 'destructive' });
    }
  };

  return (
    <>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Calendar Events
              </CardTitle>
              <CardDescription>Manage org-wide events that appear on the HR Calendar (company picnics, all-hands meetings, etc.)</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="flex justify-end">
                  <Button onClick={() => handleOpenOrgEventModal()}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Event
                  </Button>
                </div>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Title</TableHead>
                        <TableHead>Start Date</TableHead>
                        <TableHead>End Date</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {orgEventsLoading ? (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center py-8">
                            <div className="flex items-center justify-center gap-2">
                              <Loader2 className="w-4 h-4 animate-spin" />
                              Loading events...
                            </div>
                          </TableCell>
                        </TableRow>
                      ) : orgEventsError ? (
                        <TableRow>
                          <TableCell colSpan={5}>
                            <ErrorState title="Could not load events." onRetry={() => dispatch(fetchOrgEvents())} />
                          </TableCell>
                        </TableRow>
                      ) : apiOrgEvents.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center py-8">
                            <div className="flex flex-col items-center gap-2">
                              <Calendar className="w-8 h-8 text-muted-foreground" />
                              <p className="text-muted-foreground">No calendar events</p>
                              <p className="text-sm text-muted-foreground">Add your first organization-wide event</p>
                            </div>
                          </TableCell>
                        </TableRow>
                      ) : (
                        apiOrgEvents.map((event) => (
                          <TableRow key={event.id}>
                            <TableCell className="font-medium">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center flex-shrink-0">
                                  <Calendar className="w-4 h-4 text-primary" />
                                </div>
                                {event.title}
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline">
                                {new Date(event.start_date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              {event.end_date ? (
                                <Badge variant="outline">
                                  {new Date(event.end_date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                                </Badge>
                              ) : '-'}
                            </TableCell>
                            <TableCell className="max-w-xs truncate">{event.description || '-'}</TableCell>
                            <TableCell className="text-right">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button aria-label={`Actions for ${event.title}`} variant="ghost" className="h-8 w-8 p-0">
                                    <MoreHorizontal className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem onClick={() => handleOpenOrgEventModal(event)}>
                                    <Edit className="mr-2 h-4 w-4" />
                                    Edit Event
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => handleDeleteOrgEvent(event.id)} className="text-red-600">
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Delete Event
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </CardContent>
          </Card>

      {/* Add / Edit Org Event Modal */}
      <Dialog open={showOrgEventModal} onOpenChange={(v) => !v && setShowOrgEventModal(false)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingOrgEvent ? 'Edit Calendar Event' : 'Add Calendar Event'}</DialogTitle>
            <DialogDescription>Org-wide events visible to all employees on the HR Calendar.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="organization-title">Title *</Label>
              <Input id="organization-title" placeholder="e.g. Company Picnic 2025" value={orgEventForm.title} onChange={(e) => setOrgEventForm({ ...orgEventForm, title: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="organization-description-2">Description</Label>
              <Input id="organization-description-2" placeholder="Optional description" value={orgEventForm.description} onChange={(e) => setOrgEventForm({ ...orgEventForm, description: e.target.value })} />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="organization-start-date">Start Date *</Label>
                <Input id="organization-start-date" type="date" value={orgEventForm.start_date} onChange={(e) => setOrgEventForm({ ...orgEventForm, start_date: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="org-event-end-date">End Date</Label>
                <Input
                  id="org-event-end-date"
                  type="date"
                  min={orgEventForm.start_date || undefined}
                  value={orgEventForm.end_date}
                  onChange={(e) => setOrgEventForm({ ...orgEventForm, end_date: e.target.value })}
                  aria-invalid={!!orgEventDateError}
                  aria-describedby={orgEventDateError ? 'org-event-end-date-error' : undefined}
                />
              </div>
            </div>
            {orgEventDateError && (
              <p id="org-event-end-date-error" role="alert" className="text-sm text-red-500">{orgEventDateError}</p>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowOrgEventModal(false)}>Cancel</Button>
            <Button onClick={handleSaveOrgEvent} disabled={orgEventSaving || !!orgEventDateError}>
              {orgEventSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              {editingOrgEvent ? 'Update Event' : 'Add Event'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
