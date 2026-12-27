'use client';

import type { RefObject } from 'react';
import { Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { printElement } from '@/lib/print-element';
import type { PayslipViewModel } from '@/types/payroll.types';

interface PrintPayslipButtonProps {
  /** Wraps the payslip to print. */
  target: RefObject<HTMLDivElement | null>;
  payslip: Pick<PayslipViewModel, 'employeeName' | 'period'>;
  className?: string;
}

export default function PrintPayslipButton({ target, payslip, className }: PrintPayslipButtonProps) {
  return (
    <Button
      variant="outline"
      size="sm"
      className={className}
      onClick={() => target.current && printElement(target.current, `Payslip ${payslip.period} - ${payslip.employeeName}`)}
    >
      <Printer className="mr-2 h-4 w-4" />
      Print or save as PDF
    </Button>
  );
}
