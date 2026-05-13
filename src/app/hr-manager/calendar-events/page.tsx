"use client";

import React, { useState, useEffect } from "react";
import { Plus, CalendarDays, Calendar, Save, Edit, Trash2, MoreHorizontal, Loader2 } from "lucide-react";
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
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  fetchHolidays,
  createHoliday as createHolidayThunk,
  updateHoliday as updateHolidayThunk,
  deleteHoliday as deleteHolidayThunk,
  fetchOrgEvents,
  createOrgEvent as createOrgEventThunk,
  updateOrgEvent as updateOrgEventThunk,
  deleteOrgEvent as deleteOrgEventThunk,
} from "@/store/slices/organizationSlice";
import type { Holiday, CreateHolidayDto, UpdateHolidayDto, OrgCalendarEvent } from "@/types/organization.types";

export default function HRManagerCalendarEventsPage() {
  const { toast } = useToast();
  const dispatch = useAppDispatch();
  const { holidays: apiHolidays, holidaysLoading, orgEvents: apiOrgEvents, orgEventsLoading } = useAppSelector((s) => s.organization);

  useEffect(() => {
    dispatch(fetchHolidays());
    dispatch(fetchOrgEvents());
  }, [dispatch]);

  // Holiday state
  const [showHolidayModal, setShowHolidayModal] = useState(false);
  const [editingHoliday, setEditingHoliday] = useState<Holiday | null>(null);
  const [holidaySaving, setHolidaySaving] = useState(false);
  const [holidayForm, setHolidayForm] = useState<CreateHolidayDto>({ name: "", date: "", description: "", is_recurring: false });

  // Org event state
  const [showOrgEventModal, setShowOrgEventModal] = useState(false);
  const [editingOrgEvent, setEditingOrgEvent] = useState<OrgCalendarEvent | null>(null);
  const [orgEventSaving, setOrgEventSaving] = useState(false);
  const [orgEventForm, setOrgEventForm] = useState({ title: "", description: "", start_date: "", end_date: "", all_day: true });

  const openHolidayModal = (h?: Holiday) => {
    if (h) {
      setEditingHoliday(h);
      setHolidayForm({ name: h.name, date: h.date.split("T")[0], description: h.description || "", is_recurring: h.is_recurring });
    } else {
      setEditingHoliday(null);
      setHolidayForm({ name: "", date: "", description: "", is_recurring: false });
    }
    setShowHolidayModal(true);
  };

  const saveHoliday = async () => {
    if (!holidayForm.name.trim() || !holidayForm.date) {
      toast({ title: "Error", description: "Name and date are required.", variant: "destructive" });
      return;
    }
    setHolidaySaving(true);
    try {
      if (editingHoliday) {
        await dispatch(updateHolidayThunk({ id: editingHoliday.id, data: holidayForm as UpdateHolidayDto })).unwrap();
        toast({ title: "Holiday Updated" });
      } else {
        await dispatch(createHolidayThunk(holidayForm)).unwrap();
        toast({ title: "Holiday Added" });
      }
      setShowHolidayModal(false);
    } catch (error) {
      toast({ title: "Error", description: error instanceof Error ? error.message : "Failed", variant: "destructive" });
    } finally {
      setHolidaySaving(false);
    }
  };

  const deleteHoliday = async (id: number) => {
    try {
      await dispatch(deleteHolidayThunk(id)).unwrap();
      toast({ title: "Holiday Deleted" });
    } catch (error) {
      toast({ title: "Error", description: "Failed to delete holiday", variant: "destructive" });
    }
  };

  const openOrgEventModal = (e?: OrgCalendarEvent) => {
    if (e) {
      setEditingOrgEvent(e);
      setOrgEventForm({ title: e.title, description: e.description || "", start_date: e.start_date.split("T")[0], end_date: e.end_date ? e.end_date.split("T")[0] : "", all_day: e.all_day });
    } else {
      setEditingOrgEvent(null);
      setOrgEventForm({ title: "", description: "", start_date: "", end_date: "", all_day: true });
    }
    setShowOrgEventModal(true);
  };

  const saveOrgEvent = async () => {
    if (!orgEventForm.title.trim() || !orgEventForm.start_date) {
      toast({ title: "Error", description: "Title and start date are required.", variant: "destructive" });
      return;
    }
    setOrgEventSaving(true);
    try {
      if (editingOrgEvent) {
        await dispatch(updateOrgEventThunk({ id: editingOrgEvent.id, data: orgEventForm as any })).unwrap();
        toast({ title: "Event Updated" });
      } else {
        await dispatch(createOrgEventThunk(orgEventForm)).unwrap();
        toast({ title: "Event Created" });
      }
      setShowOrgEventModal(false);
    } catch (error) {
      toast({ title: "Error", description: "Failed to save event", variant: "destructive" });
    } finally {
      setOrgEventSaving(false);
    }
  };

  const deleteOrgEvent = async (id: number) => {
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
        <h1 className="text-3xl font-bold text-foreground">Calendar Management</h1>
        <p className="text-foreground/70 mt-2">Manage company holidays and organization-wide events</p>
      </div>

      <Tabs defaultValue="holidays">
        <TabsList>
          <TabsTrigger value="holidays" className="gap-2"><CalendarDays className="w-4 h-4" />Holidays</TabsTrigger>
          <TabsTrigger value="events" className="gap-2"><Calendar className="w-4 h-4" />Org Events</TabsTrigger>
        </TabsList>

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
                      <TableHead>Date</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Recurring</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {holidaysLoading ? (
                      <TableRow><TableCell colSpan={5} className="text-center py-8"><Loader2 className="w-4 h-4 animate-spin mx-auto" /></TableCell></TableRow>
                    ) : apiHolidays.length === 0 ? (
                      <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No holidays yet</TableCell></TableRow>
                    ) : apiHolidays.map((h) => (
                      <TableRow key={h.id}>
                        <TableCell className="font-medium">{h.name}</TableCell>
                        <TableCell><Badge variant="outline">{new Date(h.date).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}</Badge></TableCell>
                        <TableCell className="max-w-xs truncate">{h.description || "-"}</TableCell>
                        <TableCell><Badge variant={h.is_recurring ? "default" : "secondary"}>{h.is_recurring ? "Yes" : "No"}</Badge></TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild><Button variant="ghost" className="h-8 w-8 p-0"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>Actions</DropdownMenuLabel>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem onClick={() => openHolidayModal(h)}><Edit className="mr-2 h-4 w-4" />Edit</DropdownMenuItem>
                              <DropdownMenuItem onClick={() => deleteHoliday(h.id)} className="text-red-600"><Trash2 className="mr-2 h-4 w-4" />Delete</DropdownMenuItem>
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
                            <DropdownMenuTrigger asChild><Button variant="ghost" className="h-8 w-8 p-0"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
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

      {/* Holiday Modal */}
      <Dialog open={showHolidayModal} onOpenChange={(v) => !v && setShowHolidayModal(false)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingHoliday ? "Edit Holiday" : "Add Holiday"}</DialogTitle>
            <DialogDescription>Add a public holiday for all employees.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Name *</Label>
              <Input placeholder="e.g. Independence Day" value={holidayForm.name} onChange={(e) => setHolidayForm({ ...holidayForm, name: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Date *</Label>
              <Input type="date" value={holidayForm.date} onChange={(e) => setHolidayForm({ ...holidayForm, date: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Input placeholder="Optional" value={holidayForm.description} onChange={(e) => setHolidayForm({ ...holidayForm, description: e.target.value })} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowHolidayModal(false)}>Cancel</Button>
            <Button onClick={saveHoliday} disabled={holidaySaving}>
              {holidaySaving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {editingHoliday ? "Update" : "Add"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Org Event Modal */}
      <Dialog open={showOrgEventModal} onOpenChange={(v) => !v && setShowOrgEventModal(false)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingOrgEvent ? "Edit Event" : "Add Event"}</DialogTitle>
            <DialogDescription>Add an organization-wide calendar event.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Title *</Label>
              <Input placeholder="e.g. Company Picnic" value={orgEventForm.title} onChange={(e) => setOrgEventForm({ ...orgEventForm, title: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Input placeholder="Optional" value={orgEventForm.description} onChange={(e) => setOrgEventForm({ ...orgEventForm, description: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Start Date *</Label>
                <Input type="date" value={orgEventForm.start_date} onChange={(e) => setOrgEventForm({ ...orgEventForm, start_date: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>End Date</Label>
                <Input type="date" value={orgEventForm.end_date} onChange={(e) => setOrgEventForm({ ...orgEventForm, end_date: e.target.value })} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowOrgEventModal(false)}>Cancel</Button>
            <Button onClick={saveOrgEvent} disabled={orgEventSaving}>
              {orgEventSaving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {editingOrgEvent ? "Update" : "Add"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
