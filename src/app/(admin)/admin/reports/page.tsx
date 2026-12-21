import { EmptyState } from "@/components/marketplace";

export default function AdminReportsPage() {
  return (
    <section>
      <h1 className="page-title">Platform reports</h1>
      <p className="page-intro">Review reports about listings and marketplace activity.</p>
      <div style={{ marginTop: 24 }}>
        <EmptyState title="No reports" message="Submitted reports will appear here for moderation." />
      </div>
    </section>
  );
}
