import { ChangeEvent } from "react";

interface SearchBarProps {
  placeholder?: string;
  onSearch: (query: string) => void;
  className?: string;
  value?: string; // controlled by parent
}

export default function SearchBar({
  placeholder = "Search...",
  onSearch,
  className = "",
  value = "",
}: SearchBarProps) {
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    // 🔥 LIVE search: fire on every change
    onSearch(query);
  };

  return (
    <div className={`flex gap-2 ${className}`}>
      <input
        type="text"
        name="search"
        placeholder={placeholder}
        value={value}
        onChange={handleChange}
        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-gray-700 placeholder-gray-300"
      />
      {/* Optional button, but it just reuses the same value */}
      <button
        type="button"
        onClick={() => onSearch(value)}
        className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 outline-none"
      >
        Search
      </button>
    </div>
  );
}