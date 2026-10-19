import inventory from "./knowledge/inventory.json";

export type Vehicle = (typeof inventory.vehicles)[number];
export type PackageId = keyof typeof inventory.packages;

const PACKAGE_IDS = Object.keys(inventory.packages) as PackageId[];

export function getInventory() {
  return inventory;
}

export function availableVehicles(): Vehicle[] {
  return inventory.vehicles.filter((v) => v.status === "Available");
}

/** Compact text block injected into Gemini prompts. */
export function buildKnowledgePromptBlock(): string {
  const available = availableVehicles();
  const lines = available.map(
    (v) =>
      `${v.stock_id} | ${v.year} ${v.make} ${v.model} ${v.trim} | ${v.body} ${v.drivetrain} | $${v.price_usd.toLocaleString("en-US")} | ${v.miles.toLocaleString("en-US")} mi | ${v.pitch_one_liner}`,
  );

  const packages = PACKAGE_IDS.map((id) => {
    const title = inventory.package_titles[id];
    const ids = inventory.packages[id].join(", ");
    return `- ${id} (${title}): ${ids}`;
  }).join("\n");

  return `SUMMIT AUTO SALES — INVENTORY KNOWLEDGE (demo only)
Hours: Mon–Sat 9–7, Sun 11–5. Main line (555) 014-0100. Financing + trade-ins + test drives by appointment. 7-day/250-mile exchange on most cars.
Only recommend status=Available vehicles from this list. Prefer a named package when it fits.

PACKAGES:
${packages}

AVAILABLE STOCK (stock_id | vehicle | body/drive | price | miles | pitch):
${lines.join("\n")}

When drafting suggested_sms, prefer the matching package SMS (use real prices/miles from stock). Address the CUSTOMER by first name, never the agent.`;
}

/** Pick the best inventory package from analysis fields. */
export function selectPackageId(input: {
  vehicleInterest?: string;
  customerIntent?: string;
  summary?: string;
  leadScore?: string;
}): PackageId {
  const blob = [
    input.vehicleInterest,
    input.customerIntent,
    input.summary,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  if (/rav4|cr-?v|crv|trade[\s-]?in|civic/.test(blob)) return "rav4_crv_under_30k";
  if (/sedan|camry|accord|commute/.test(blob)) return "sedan_around_20k";
  if (/4wd|awd|winter|snow|forester|cherokee|outback/.test(blob)) return "winter_4wd_suv";
  if (/under\s*\$?15|budget|cheap|student|lowest/.test(blob)) return "budget_under_15k";
  if (/suv|crossover|family|25\s*k|twenty[\s-]?five/.test(blob)) return "family_suv_under_25k";
  if (input.leadScore === "cold") return "budget_under_15k";
  return "family_suv_under_25k";
}

export function smsFromPackage(
  packageId: PackageId | string,
  firstName: string,
): string | null {
  const id = (PACKAGE_IDS.includes(packageId as PackageId)
    ? packageId
    : null) as PackageId | null;
  if (!id) return null;
  const tpl = inventory.sms_templates[id]?.sms_template;
  if (!tpl) return null;
  const name = firstName?.trim() || "there";
  return tpl.replaceAll("{first_name}", name);
}

export function isPackageId(value: unknown): value is PackageId {
  return typeof value === "string" && PACKAGE_IDS.includes(value as PackageId);
}
