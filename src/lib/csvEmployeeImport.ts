/**
 * Client-side CSV parsing for employee bulk import (one POST per row via existing API).
 */

export const EMPLOYEE_IMPORT_CSV_TEMPLATE = `first_name,last_name,email,department_id,position,salary,hire_date,user_role
Jane,Doe,jane.doe@example.com,1,Software Engineer,75000,2024-01-15,employee`;

export type CsvEmployeeRowInput = {
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  department_id?: number;
  position?: string;
  salary?: number;
  hire_date?: string;
  role?: 'employee' | 'hr_manager';
};

function normalizeHeader(cell: string): string {
  return cell.trim().toLowerCase().replace(/\s+/g, '_');
}

/** RFC-style CSV line parser (commas, optional quotes). */
export function parseCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (inQuotes) {
      if (c === '"') {
        if (line[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cur += c;
      }
    } else if (c === '"') {
      inQuotes = true;
    } else if (c === ',') {
      out.push(cur.trim());
      cur = '';
    } else {
      cur += c;
    }
  }
  out.push(cur.trim());
  return out;
}

function parseRoleValue(
  raw: string | undefined,
  importerIsAdmin: boolean,
): 'employee' | 'hr_manager' | undefined {
  if (!raw) return undefined;
  const v = raw.trim().toLowerCase();
  if (v === 'hr_manager' || v === 'hr manager' || v === 'hr-manager') {
    return importerIsAdmin ? 'hr_manager' : 'employee';
  }
  if (v === 'employee' || v === 'staff') return 'employee';
  return undefined;
}

function resolveDepartmentId(
  deptCell: string | undefined,
  deptIdCell: string | undefined,
  departmentNameToId: Record<string, number>,
): number | undefined {
  if (deptIdCell !== undefined && deptIdCell.trim() !== '') {
    const n = parseInt(deptIdCell.trim(), 10);
    if (!Number.isNaN(n)) return n;
  }
  if (!deptCell || deptCell.trim() === '') return undefined;
  const key = deptCell.trim().toLowerCase();
  return departmentNameToId[key];
}

function splitName(full: string): { first_name: string; last_name: string } {
  const t = full.trim();
  const idx = t.indexOf(' ');
  if (idx === -1) {
    return { first_name: t, last_name: '-' };
  }
  return {
    first_name: t.slice(0, idx).trim(),
    last_name: t.slice(idx + 1).trim() || '-',
  };
}

/**
 * Maps header names (case-insensitive) to column indices.
 */
function buildHeaderIndex(headerRow: string[]): Record<string, number> {
  const map: Record<string, number> = {};
  headerRow.forEach((h, i) => {
    map[normalizeHeader(h)] = i;
  });
  return map;
}

function cell(row: string[], idxMap: Record<string, number>, ...names: string[]): string | undefined {
  for (const n of names) {
    const i = idxMap[normalizeHeader(n)];
    if (i !== undefined && row[i] !== undefined) {
      const v = row[i].trim();
      if (v !== '') return v;
    }
  }
  return undefined;
}

export function csvTextToEmployeeRows(
  text: string,
  departmentNameToId: Record<string, number>,
  importerIsAdmin: boolean,
): CsvEmployeeRowInput[] {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
  if (lines.length < 2) {
    throw new Error('CSV must include a header row and at least one data row.');
  }

  const headerCells = parseCsvLine(lines[0]);
  const idxMap = buildHeaderIndex(headerCells);
  const hasEmail = 'email' in idxMap || headerCells.some((h) => normalizeHeader(h) === 'email');
  if (!hasEmail) {
    throw new Error('CSV must include an "email" column.');
  }

  const rows: CsvEmployeeRowInput[] = [];

  for (let r = 1; r < lines.length; r++) {
    const cells = parseCsvLine(lines[r]);
    if (cells.every((c) => c.trim() === '')) continue;

    const email = cell(cells, idxMap, 'email', 'email_address');
    if (!email) continue;

    let first_name = cell(cells, idxMap, 'first_name', 'firstname', 'first');
    let last_name = cell(cells, idxMap, 'last_name', 'lastname', 'last');
    const nameCol = cell(cells, idxMap, 'name', 'full_name');
    if ((!first_name || !last_name) && nameCol) {
      const sp = splitName(nameCol);
      first_name = first_name || sp.first_name;
      last_name = last_name || sp.last_name;
    }
    if (!first_name || !last_name) {
      throw new Error(`Row ${r + 1}: missing name (use first_name/last_name or name).`);
    }

    const department_id = resolveDepartmentId(
      cell(cells, idxMap, 'department', 'dept', 'department_name'),
      cell(cells, idxMap, 'department_id', 'dept_id'),
      departmentNameToId,
    );

    const userRoleRaw =
      cell(cells, idxMap, 'user_role', 'app_role', 'system_role', 'access_role') ||
      undefined;
    const roleCol = cell(cells, idxMap, 'role', 'job_role');
    let role = parseRoleValue(userRoleRaw, importerIsAdmin);
    if (!role && roleCol) {
      const asUser = parseRoleValue(roleCol, importerIsAdmin);
      if (asUser) role = asUser;
    }

    const position =
      cell(cells, idxMap, 'position', 'job_title', 'title') ||
      (roleCol && !parseRoleValue(roleCol, importerIsAdmin) ? roleCol : undefined);

    const salaryRaw = cell(cells, idxMap, 'salary', 'pay');
    let salary: number | undefined;
    if (salaryRaw) {
      const n = parseFloat(salaryRaw.replace(/,/g, ''));
      if (!Number.isNaN(n)) salary = n;
    }

    const hire_date = cell(cells, idxMap, 'hire_date', 'hiredate', 'start_date');
    const phone = cell(cells, idxMap, 'phone', 'phone_number', 'mobile');

    rows.push({
      first_name,
      last_name,
      email,
      phone,
      department_id,
      position,
      salary,
      hire_date,
      role,
    });
  }

  if (rows.length === 0) {
    throw new Error('No data rows found in CSV.');
  }

  return rows;
}
