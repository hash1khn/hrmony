'use client';

import React from 'react';
import { PayslipViewModel } from '@/types/payroll.types';
import { formatDateOnlyRange } from '@/lib/dateUtils';
import { rupeesInWords } from '@/lib/amount-in-words';

interface PakistanPayslipProps {
  data: PayslipViewModel;
}

type AmountLine = { name: string; amount: number };

const CELL = 'border border-gray-400 px-3 py-1.5';
const HEAD = `${CELL} bg-gray-100 text-left font-semibold`;
const MONEY = `${CELL} text-right tabular-nums whitespace-nowrap`;

function fmt(amount: number): string {
  return amount.toLocaleString('en-PK', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** Pairs values two to a row, the way payslips lay out label and value columns. */
function inPairs<T>(items: T[]): [T, T | undefined][] {
  return Array.from({ length: Math.ceil(items.length / 2) }, (_, i) => [items[i * 2], items[i * 2 + 1]]);
}

/** Black on white on purpose, whatever the app theme: it is a document people print and give to banks. */
export default function PakistanPayslip({ data }: PakistanPayslipProps) {
  const details: [string, string][] = (
    [
      ['Employee Name', data.employeeName],
      ['Employee ID', data.employeeId],
      ['Designation', data.designation],
      ['Department', data.department],
      ['CNIC', data.cnic],
      ['Date of Joining', data.joiningDate],
      ['Bank', data.bankName],
      ['Account No.', data.accountMasked],
      ['EOBI No.', data.eobiNumber],
      ['Social Security No.', data.socialSecurityNumber],
      ['Pay Period', formatDateOnlyRange(data.periodStart, data.periodEnd)],
    ] as [string, string | undefined][]
  ).filter((row): row is [string, string] => Boolean(row[1]));

  const earnings: AmountLine[] = [
    { name: 'Basic Salary', amount: data.basicSalary },
    ...data.allowances,
    ...data.earnings,
  ];
  const rows = Math.max(earnings.length, data.deductions.length);
  const attendance = data.attendanceSummary;

  return (
    <div className="overflow-x-auto bg-white p-6 text-[13px] leading-snug text-black print:p-0">
      <div className="min-w-[34rem] space-y-4">
        <header className="border-b-2 border-black pb-3 text-center">
          {data.companyLogoUrl && (
            // eslint-disable-next-line @next/next/no-img-element -- companies host logos on any domain
            <img src={data.companyLogoUrl} alt="" className="mx-auto mb-2 h-12 w-auto object-contain" />
          )}
          {data.companyName && <p className="text-xl font-bold">{data.companyName}</p>}
          {data.companyAddress && <p className="text-xs">{data.companyAddress}</p>}
          <h2 className="mt-2 text-base font-bold uppercase text-black">Salary Slip</h2>
          <p>For the month of {data.period}</p>
        </header>

        <table className="w-full border-collapse">
          <tbody>
            {inPairs(details).map(([left, right]) => (
              <tr key={left[0]}>
                <th scope="row" className={`${HEAD} w-[18%]`}>{left[0]}</th>
                <td className={`${CELL} w-[32%]`} colSpan={right ? 1 : 3}>{left[1]}</td>
                {right && (
                  <>
                    <th scope="row" className={`${HEAD} w-[18%]`}>{right[0]}</th>
                    <td className={`${CELL} w-[32%]`}>{right[1]}</td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>

        <table className="w-full border-collapse">
          <thead>
            <tr>
              <th scope="col" className={`${HEAD} w-[32%]`}>Earnings</th>
              <th scope="col" className={`${HEAD} w-[18%] !text-right`}>Amount (PKR)</th>
              <th scope="col" className={`${HEAD} w-[32%]`}>Deductions</th>
              <th scope="col" className={`${HEAD} w-[18%] !text-right`}>Amount (PKR)</th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: rows }, (_, i) => (
              <tr key={i}>
                <AmountCells line={earnings[i]} />
                <AmountCells line={data.deductions[i]} />
              </tr>
            ))}
            <tr className="font-semibold">
              <td className={CELL}>Gross Salary</td>
              <td className={MONEY}>{fmt(data.grossSalary)}</td>
              <td className={CELL}>Total Deductions</td>
              <td className={MONEY}>{fmt(data.totalDeductions)}</td>
            </tr>
            <tr className="bg-gray-100 text-sm font-bold">
              <td className={CELL} colSpan={3}>Net Salary</td>
              <td className={MONEY}>{fmt(data.netSalary)}</td>
            </tr>
            <tr>
              <td className={CELL} colSpan={4}>
                <span className="font-semibold">In words:</span> {rupeesInWords(data.netSalary)}
              </td>
            </tr>
          </tbody>
        </table>

        {data.employerContributions.length > 0 && (
          <table className="w-full border-collapse">
            <thead>
              <tr>
                <th scope="col" className={HEAD}>Paid by employer (not deducted from salary)</th>
                <th scope="col" className={`${HEAD} w-[18%] !text-right`}>Amount (PKR)</th>
              </tr>
            </thead>
            <tbody>
              {data.employerContributions.map((line, i) => (
                <tr key={i}>
                  <AmountCells line={line} />
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {attendance && attendance.totalDays > 0 && (
          <CountTable
            head={['Total Days', 'Present', 'Absent', 'Late', 'Half Day', 'On Leave']}
            rows={[[attendance.totalDays, attendance.present, attendance.absent, attendance.late, attendance.halfDay, attendance.onLeave]]}
          />
        )}

        {data.leaveBalances.length > 0 && (
          <CountTable
            head={['Leave Type', 'Entitled', 'Used', 'Remaining']}
            rows={data.leaveBalances.map((lb) => [lb.leaveType, lb.entitled, lb.used, lb.remaining])}
          />
        )}

        <p className="pt-2 text-center text-xs">
          This is a computer-generated salary slip and does not require a signature.
        </p>
      </div>
    </div>
  );
}

function AmountCells({ line }: { line?: AmountLine }) {
  return (
    <>
      <td className={CELL}>{line?.name}</td>
      <td className={MONEY}>{line && fmt(line.amount)}</td>
    </>
  );
}

function CountTable({ head, rows }: { head: string[]; rows: (string | number)[][] }) {
  return (
    <table className="w-full border-collapse">
      <thead>
        <tr>
          {head.map((label) => (
            <th key={label} scope="col" className={HEAD}>{label}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={i}>
            {row.map((value, j) => (
              <td key={j} className={CELL}>{value}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
