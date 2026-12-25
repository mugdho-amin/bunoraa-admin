import type { App } from "antd";

export type CsvImportResult = {
  message?: string;
  created: number;
  updated: number;
  skipped: number;
  error: number;
  errors?: Array<{ row: number; error: string }>;
  warnings?: string[];
};

type Notifier = ReturnType<typeof App.useApp>["notification"];

const SHOWN = 8;

function lines(items: string[], total = items.length) {
  return (
    <ul style={{ margin: 0, paddingInlineStart: 18 }}>
      {items.slice(0, SHOWN).map((item, index) => (
        <li key={index}>{item}</li>
      ))}
      {total > SHOWN ? <li>and {total - SHOWN} more</li> : null}
    </ul>
  );
}

/** Tell the user what a CSV import saved. One bad row means nothing was saved. */
export function notifyImportResult(notification: Notifier, label: string, result: CsvImportResult) {
  const errors = result.errors ?? [];
  if (result.error > 0 || errors.length > 0) {
    notification.error({
      message: result.message || `Nothing was imported. Fix ${result.error} row(s) and try again.`,
      description: errors.length ? lines(errors.map((item) => `Row ${item.row}: ${item.error}`)) : undefined,
      duration: 0,
    });
    return;
  }

  const counts = `${result.created} created · ${result.updated} updated · ${result.skipped} skipped`;
  const warnings = result.warnings ?? [];
  if (warnings.length > 0) {
    notification.warning({
      message: result.message || `Imported ${label} with warnings`,
      description: (
        <>
          <div>{counts}</div>
          {lines(warnings)}
        </>
      ),
      duration: 0,
    });
    return;
  }

  notification.success({
    message: `Imported ${result.created + result.updated} ${label}`,
    description: counts,
  });
}
