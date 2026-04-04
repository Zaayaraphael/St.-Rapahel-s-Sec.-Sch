/**
 * Responsive Table component that stacks on mobile and scrolls horizontally
 */
import { Card, CardContent } from './Card';

export const Table = ({ className = '', children, ...props }) => (
  <div className={`overflow-x-auto ${className}`} {...props}>
    <table className="min-w-full divide-y divide-gray-200">
      {children}
    </table>
  </div>
);

export const TableHeader = ({ className = '', children, ...props }) => (
  <thead className={`bg-gray-50 ${className}`} {...props}>
    {children}
  </thead>
);

export const TableBody = ({ className = '', children, ...props }) => (
  <tbody className={`bg-white divide-y divide-gray-200 ${className}`} {...props}>
    {children}
  </tbody>
);

export const TableRow = ({ className = '', children, ...props }) => (
  <tr className={className} {...props}>
    {children}
  </tr>
);

export const TableHead = ({ className = '', children, ...props }) => (
  <th
    className={`px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider ${className}`}
    {...props}
  >
    {children}
  </th>
);

export const TableCell = ({ className = '', children, ...props }) => (
  <td
    className={`px-4 py-4 whitespace-nowrap text-sm text-gray-900 ${className}`}
    {...props}
  >
    {children}
  </td>
);

/**
 * Mobile-friendly table that displays data as cards on small screens
 */
export const ResponsiveTable = ({
  data,
  columns,
  keyField = '_id',
  className = '',
  mobileCard: MobileCardComponent,
  ...props
}) => {
  if (!data || data.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No data available
      </div>
    );
  }

  return (
    <>
      {/* Desktop Table View */}
      <div className={`hidden md:block ${className}`}>
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((col, index) => (
                <TableHead key={col.key || index}>
                  {col.header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((item) => (
              <TableRow key={item[keyField]}>
                {columns.map((col, index) => (
                  <TableCell key={col.key || index}>
                    {col.render ? col.render(item) : item[col.key]}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Mobile Card View */}
      <div className={`md:hidden space-y-4 ${className}`}>
        {data.map((item) => (
          MobileCardComponent ? (
            <MobileCardComponent key={item[keyField]} data={item} />
          ) : (
            <Card key={item[keyField]}>
              <CardContent className="p-4">
                {columns.map((col, index) => (
                  <div key={col.key || index} className="flex justify-between py-2 border-b border-gray-100 last:border-b-0">
                    <span className="font-medium text-gray-600 text-sm">{col.header}:</span>
                    <span className="text-gray-900 text-sm">
                      {col.render ? col.render(item) : item[col.key]}
                    </span>
                  </div>
                ))}
              </CardContent>
            </Card>
          )
        ))}
      </div>
    </>
  );
};