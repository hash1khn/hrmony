import { useEffect, useRef } from 'react';
import { useToast } from '@/components/ui/use-toast';
import { useSubmitLock } from '@/hooks/useSubmitLock';
import { downloadCsv, exportAttendances, fetchAttendanceExportPage } from '@/lib/attendanceCsvExport';
import type { AttendanceQueryDto } from '@/types/attendance.types';

interface UseAttendanceExportOptions {
  query: AttendanceQueryDto;
  searchTerm: string;
  filename: string;
  departmentName: (departmentId: number | null | undefined) => string;
  includeLocation: boolean;
}

export function useAttendanceExport(options: UseAttendanceExportOptions) {
  const { toast } = useToast();
  const lock = useSubmitLock();
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const exportCsv = () =>
    lock.run(() =>
      exportAttendances(options, {
        fetchPage: fetchAttendanceExportPage,
        download: downloadCsv,
        notify: toast,
        isMounted: () => mounted.current,
      }),
    );

  return { pending: lock.pending, exportCsv };
}
