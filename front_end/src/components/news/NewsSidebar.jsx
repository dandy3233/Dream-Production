export default function NewsSidebar({ categories = ['All', 'Academy', 'Productions', 'Events'], onSelectCategory }) {
  return (
    <aside className="bg-white p-6 rounded-2xl border space-y-4">
      <h3 className="font-bold text-navy">Categories</h3>
      <ul className="space-y-2 text-sm">
        {categories.map((cat) => (
          <li key={cat}>
            <button
              onClick={() => onSelectCategory?.(cat)}
              className="text-slateBrand hover:text-navy font-medium"
            >
              {cat}
            </button>
          </li>
        ))}
      </ul>
    </aside>
  );
}
