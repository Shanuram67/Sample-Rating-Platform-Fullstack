export default function StatCard({ title, value }) {
  return (
    <div className="p-4 border rounded shadow-sm bg-white">
      <div className="text-sm text-gray-600">{title}</div>
      <div className="text-2xl font-bold">{value ?? 0}</div>
    </div>
  );
}
