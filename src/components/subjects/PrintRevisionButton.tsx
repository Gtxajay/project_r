"use client";

import { Button } from "@/components/ui";

export function PrintRevisionButton() {
  return (
    <Button
      type="button"
      variant="primary"
      size="sm"
      onClick={() => window.print()}
      className="no-print"
    >
      Print / Save as PDF
    </Button>
  );
}
