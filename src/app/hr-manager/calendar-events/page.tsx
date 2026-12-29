"use client";

import React, { useState, useEffect } from "react";
import { Plus, CalendarDays, Calendar, Edit, Trash2, MoreHorizontal, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/use-toast";
import { useConfirm } from "@/components/ui/confirm-provider";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  fetchOrgEvents,
  createOrgEvent as createOrgEventThunk,
  updateOrgEvent as updateOrgEventThunk,
  deleteOrgEvent as deleteOrgEventThunk,
} from "@/store/slices/organizationSlice";
import type { Holiday, OrgCalendarEvent } from "@/types/organization.types";
import { formatDateOnlyRange } from "@/lib/dateUtils";
import {
  EMPTY_ORG_EVENT_FORM,
  OrgEventForm,
  orgEventEndDateError,
  orgEventFormFrom,
  toCreateOrgEventDto,
  toUpdateOrgEventDto,
} from "@/lib/orgEventForm";
import { toErrorMessage } from "@/lib/utils";
import { HolidayFormDialog } from "@/components/holidays/HolidayFormDialog";
import { HolidayPager, holidayTotalPages, useHolidayPage } from "@/components/holidays/HolidayPager";
import { GlobalHolidayActions, GlobalHolidayBadges } from "@/components/holidays/GlobalHolidayActions";
import { HOLIDAY_FEATURES, useAnyFeature } from "@/lib/features";

export default function HRManagerCalendarEventsPage() {
  const confirm = useConfirm();
  const { toast } = useToast();
  const dispatch = useAppDispatch();
  const { holidays: apiHolidays, holidaysLoading, holidaysTotal, holidaysError, orgEvents: apiOrgEvents, orgEventsLoading } = useAppSelector((s) => s.organization);
  const holidaysOn = useAnyFeature(...HOLIDAY_FEATURES);
  const { page: holidayPage, setPage: setHolidayPage, removeHoliday } = useHolidayPage(holidaysOn);

  useEffect(() => {
    dispatch(fetchOrgEvents());
  }, [dispatch]);

  // Holiday state
  const [selectedTab, setSelectedTab] = useState("holidays");
  const [showHolidayModal, setShowHolidayModal] = useState(false);
  const [editingHoliday, setEditingHoliday] = useState<Holiday | null>(null);

  // Org event state
  const [showOrgEventModal, setShowOrgEventModal] = useState(false);
  const [editingOrgEvent, setEditingOrgEvent] = useState<OrgCalendarEvent | null>(null);
  const [orgEventSaving, setOrgEventSaving] = useState(false);
  const [orgEventForm, setOrgEventForm] = useState<OrgEventForm>(EMPTY_ORG_EVENT_FORM);
  const orgEventDateError = orgEventEndDateError(orgEventForm);

  const openHolidayModal = (h?: Holiday) => {
    setEditingHoliday(h ?? null);
    setShowHolidayModal(true);
  };

  const deleteHoliday = async (id: number) => {
    if (!(await confirm({ title: "Delete this holiday?", description: "This cannot be undone.", confirmLabel: "Delete holiday" }))) return;
    try {
      await removeHoliday(id);
      toast({ title: "Holiday Deleted" });
    } catch (error) {
      toast({ title: "Error", description: "Failed to delete holiday", variant: "destructive" });
    }
  };

  const openOrgEventModal = (e?: OrgCalendarEvent) => {
    if (e) {
      setEditingOrgEvent(e);
      setOrgEventForm(orgEventFormFrom(e));
    } else {
      setEditingOrgEvent(null);
      setOrgEventForm(EMPTY_ORG_EVENT_FORM);
    }
    setShowOrgEventModal(true);
  };

  const saveOrgEvent = async () => {
    if (!orgEventForm.title.trim() || !orgEventForm.start_date) {
      toast({ title: "Error", description: "Title and start date are required.", variant: "destructive" });
      return;
    }
    if (orgEventDateError) return;
    setOrgEventSaving(true);
    try {
      if (editingOrgEvent) {
        await dispatch(
          updateOrgEventThunk({ id: editingOrgEvent.id, data: toUpdateOrgEventDto(orgEventForm, editingOrgEvent) }),
        ).unwrap();
        toast({ title: "Event Updated" });
      } else {
        await dispatch(createOrgEventThunk(toCreateOrgEventDto(orgEventForm))).unwrap();
        toast({ title: "Event Created" });
      }
      setShowOrgEventModal(false);
    } catch (error) {
      toast({ title: "Error", description: toErrorMessage(error, "Failed to save event"), variant: "destructive" });
    } finally {
      setOrgEventSaving(false);
    }
  };

  const deleteOrgEvent = async (id: number) => {
    if (!(await confirm({ title: "Delete this event?", description: "It is removed from the calendar for everyone. This cannot be undone.", confirmLabel: "Delete event" }))) return;
    try {
      await dispatch(deleteOrgEventThunk(id)).unwrap();
      toast({ title: "Event Deleted" });
    } catch (error) {
      toast({ title: "Error", description: "Failed to delete event", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Calendar Management</h1>
        <p className="text-foreground/70 mt-2">Manage company holidays and organization-wide events</p>
      </div>

      <Tabs value={holidaysOn ? selectedTab : "events"} onValueChange={setSelectedTab}>
        <TabsList>
          {holidaysOn && <TabsTrigger value="holidays" className="gap-2"><CalendarDays className="w-4 h-4" />Holidays</TabsTrigger>}
          <TabsTrigger value="events" className="gap-2"><Calendar className="w-4 h-4" />Org Events</TabsTrigger>
        </TabsList>

        {holidaysOn && (
        <TabsContent value="holidays" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><CalendarDays className="w-5 h-5" />Public Holidays</CardTitle>
              <CardDescription>Manage company holidays visible on the HR Calendar</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-end">
                <Button onClick={() => openHolidayModal()}>
                  <Plus className="w-4 h-4 mr-2" />Add Holiday
                </Button>
              </div>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Dates</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Recurring</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {holidaysLoading ? (
                      <TableRow><TableCell colSpan={5} className="text-center py-8"><Loader2 className="w-4 h-4 animate-spin mx-auto" /></TableCell></TableRow>
                    ) : holidaysError ? (
                      <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">Could not load holidays</TableCell></TableRow>
                    ) : apiHolidays.length === 0 ? (
                      <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No holidays yet</TableCell></TableRow>
                    ) : apiHolidays.map((h) => (
                      <TableRow key={h.id}>
                        <TableCell className="font-medium">{h.name}{h.organization_id === null && <GlobalHolidayBadges holiday={h} />}</TableCell>
                        <TableCell><Badge variant="outline">{formatDateOnlyRange(h.date, h.end_date)}</Badge></TableCell>
                        <TableCell className="max-w-xs truncate">{h.description || "-"}</TableCell>
                        <TableCell><Badge variant={h.is_recurring ? "default" : "secondary"}>{h.is_recurring ? "Yes" : "No"}</Badge></TableCell>
                        <TableCell className="text-right">
                          {h.organization_id === null ? (
                            <GlobalHolidayActions holiday={h} />
                          ) : (
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild><Button aria-label={`Actions for ${h.name}`} variant="ghost" className="h-8 w-8 p-0"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>Actions</DropdownMenuLabel>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem onClick={() => openHolidayModal(h)}><Edit className="mr-2 h-4 w-4" />Edit</DropdownMenuItem>
                              <DropdownMenuItem onClick={() => deleteHoliday(h.id)} className="text-red-600"><Trash2 className="mr-2 h-4 w-4" />Delete</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              {!holidaysLoading && apiHolidays.length > 0 && (
                <HolidayPager page={holidayPage} totalPages={holidayTotalPages(holidaysTotal)} onPageChange={setHolidayPage} />
              )}
            </CardContent>
          </Card>
        </TabsContent>
        )}

        <TabsContent value="events" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Calendar className="w-5 h-5" />Organization Events</CardTitle>
              <CardDescription>Company-wide events like team outings, all-hands, etc.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-end">
                <Button onClick={() => openOrgEventModal()}>
                  <Plus className="w-4 h-4 mr-2" />Add Event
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
                      <TableRow><TableCell colSpan={5} className="text-center py-8"><Loader2 className="w-4 h-4 animate-spin mx-auto" /></TableCell></TableRow>
                    ) : apiOrgEvents.length === 0 ? (
                      <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No events yet</TableCell></TableRow>
                    ) : apiOrgEvents.map((e) => (
                      <TableRow key={e.id}>
                        <TableCell className="font-medium">{e.title}</TableCell>
                        <TableCell><Badge variant="outline">{new Date(e.start_date).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}</Badge></TableCell>
                        <TableCell>{e.end_date ? <Badge variant="outline">{new Date(e.end_date).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}</Badge> : "-"}</TableCell>
                        <TableCell className="max-w-xs truncate">{e.description || "-"}</TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild><Button aria-label={`Actions for ${e.title}`} variant="ghost" className="h-8 w-8 p-0"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>Actions</DropdownMenuLabel>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem onClick={() => openOrgEventModal(e)}><Edit className="mr-2 h-4 w-4" />Edit</DropdownMenuItem>
                              <DropdownMenuItem onClick={() => deleteOrgEvent(e.id)} className="text-red-600"><Trash2 className="mr-2 h-4 w-4" />Delete</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <HolidayFormDialog open={showHolidayModal} holiday={editingHoliday} onOpenChange={setShowHolidayModal} page={holidayPage} />

      {/* Org Event Modal */}
      <Dialog open={showOrgEventModal} onOpenChange={(v) => !v && setShowOrgEventModal(false)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingOrgEvent ? "Edit Event" : "Add Event"}</DialogTitle>
            <DialogDescription>Add an organization-wide calendar event.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="calendar-events-title">Title *</Label>
              <Input id="calendar-events-title" placeholder="e.g. Company Picnic" value={orgEventForm.title} onChange={(e) => setOrgEventForm({ ...orgEventForm, title: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="calendar-events-description">Description</Label>
              <Input id="calendar-events-description" placeholder="Optional" value={orgEventForm.description} onChange={(e) => setOrgEventForm({ ...orgEventForm, description: e.target.value })} />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="calendar-events-start-date">Start Date *</Label>
                <Input id="calendar-events-start-date" type="date" value={orgEventForm.start_date} onChange={(e) => setOrgEventForm({ ...orgEventForm, start_date: e.target.value })} />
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
                  aria-describedby={orgEventDateError ? "org-event-end-date-error" : undefined}
                />
              </div>
            </div>
            {orgEventDateError && (
              <p id="org-event-end-date-error" role="alert" className="text-sm text-red-500">{orgEventDateError}</p>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowOrgEventModal(false)}>Cancel</Button>
            <Button onClick={saveOrgEvent} disabled={orgEventSaving || !!orgEventDateError}>
              {orgEventSaving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {editingOrgEvent ? "Update" : "Add"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
