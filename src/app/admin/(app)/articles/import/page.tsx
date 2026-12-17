import ImportForm from "@/components/admin/ImportForm";
import { requireStaff } from "@/lib/admin/auth";

export default async function ImportPage() {
  await requireStaff();
  return (<div><h1 className="mb-5 font-display text-2xl font-bold">Importer des articles (CSV)</h1><ImportForm /></div>);
}
