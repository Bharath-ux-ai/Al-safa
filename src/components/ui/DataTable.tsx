import type { ReactNode } from 'react';
import { useNavigate } from 'react-router';

export interface Column<T> { head: string; cell: (row: T) => ReactNode; right?: boolean; /** Container width from which the column shows. */ from?: '2xl' | '4xl' | '5xl' }
const hide = { '2xl': 'hidden @2xl:table-cell', '4xl': 'hidden @4xl:table-cell', '5xl': 'hidden @5xl:table-cell' };

/** Rows open on click; the first cell should hold a real link or button for keyboard users. */
export function DataTable<T>({ columns, rows, rowKey, to, onRow, empty }: {
  columns: Column<T>[]; rows: T[]; rowKey: (r: T) => string; to?: (r: T) => string; onRow?: (r: T) => void; empty: ReactNode;
}) {
  const navigate = useNavigate();
  if (!rows.length) return <>{empty}</>;
  const cls = (c: Column<T>) => `${c.from ? hide[c.from] : ''} ${c.right ? 'text-end' : 'text-start'}`;
  const clickable = to || onRow;
  return (
    <div className="overflow-x-auto">
      <table className="tnum w-full text-[15px]">
        <thead><tr className="border-b border-line text-sm text-muted">{columns.map((c) => <th key={c.head} scope="col" className={`px-4 py-3 font-medium whitespace-nowrap first:ps-5 last:pe-5 ${cls(c)}`}>{c.head}</th>)}</tr></thead>
        <tbody className="divide-y divide-line">
          {rows.map((r) => (
            <tr key={rowKey(r)} className={clickable ? 'cursor-pointer hover:bg-ground' : ''} onClick={(e) => { if ((e.target as HTMLElement).closest('button,a,input')) return; if (to) navigate(to(r)); else onRow?.(r); }}>
              {columns.map((c) => <td key={c.head} className={`px-4 py-3 align-middle first:ps-5 last:pe-5 ${cls(c)}`}>{c.cell(r)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
