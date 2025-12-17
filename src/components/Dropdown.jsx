// components/Dropdown.jsx
import { useState, useRef, useEffect } from "react";
import PropTypes from "prop-types";

function Dropdown({
  items = [],
  selectedId,
  onSelect,
  placeholder = "اختر من القائمة",
  className = "",
  itemLabelKey = "name",
  disabled = false,
  loading = false,
  error = null,
  searchable = false,
  noResultsText = "لا توجد نتائج",
}) {
  const [showDropdown, setShowDropdown] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const dropdownRef = useRef(null);

  // إغلاق القائمة عند النقر خارجها
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredItems = searchable
    ? items.filter((item) =>
        item[itemLabelKey]?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : items;

  const selectedItem = items.find((item) => item.id === selectedId);

  if (loading) {
    return (
      <div
        className={`w-full p-3 bg-surface rounded-lg text-text border border-input-background ${className}`}
      >
        جاري التحميل...
      </div>
    );
  }

  if (error) {
    return (
      <div
        className={`w-full p-3 bg-error/10 rounded-lg text-error border border-error/20 ${className}`}
      >
        {error}
      </div>
    );
  }

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      {/* الزر الرئيسي */}
      <button
        type="button"
        className={`w-full p-3 pr-10 bg-surface rounded-lg text-text font-medium text-right flex justify-between items-center border border-input-background transition ${
          disabled
            ? "opacity-50 cursor-not-allowed"
            : "hover:bg-input-background focus:outline-none focus:ring-2 focus:ring-primary"
        }`}
        onClick={() => !disabled && setShowDropdown(!showDropdown)}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={showDropdown}
      >
        <span className="truncate">
          {selectedId
            ? selectedItem?.[itemLabelKey] || "عنصر غير معروف"
            : placeholder}
        </span>
        <svg
          className={`w-5 h-5 text-hint flex-shrink-0 transition-transform ${
            showDropdown ? "rotate-180" : ""
          }`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      {/* القائمة المنسدلة */}
      {showDropdown && (
        <div className="absolute z-10 mt-1 w-full bg-surface shadow-lg rounded-lg border border-input-background max-h-60 overflow-hidden">
          {/* شريط البحث */}
          {searchable && (
            <div className="p-2 border-b border-input-background">
              <input
                type="text"
                placeholder="ابحث..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full p-2 bg-input-background rounded-lg text-text placeholder-hint focus:outline-none focus:ring-1 focus:ring-primary"
                autoFocus
              />
            </div>
          )}

          {/* قائمة العناصر */}
          <ul className="overflow-y-auto max-h-52">
            {!filteredItems.length ? (
              <li className="px-4 py-3 text-center text-secondary-text text-sm">
                {noResultsText}
              </li>
            ) : (
              <>
                {/* خيار "إلغاء الاختيار" */}
                <li>
                  <button
                    className={`block w-full text-right px-4 py-2.5 text-sm font-medium ${
                      !selectedId
                        ? "bg-primary text-text-header"
                        : "text-text hover:bg-input-background"
                    }`}
                    onClick={() => {
                      onSelect(null);
                      setShowDropdown(false);
                    }}
                  >
                    {placeholder}
                  </button>
                </li>

                {filteredItems.map((item) => (
                  <li key={item.id}>
                    <button
                      className={`block w-full text-right px-4 py-2.5 text-sm font-medium ${
                        selectedId === item.id
                          ? "bg-primary text-text-header"
                          : "text-text hover:bg-input-background"
                      }`}
                      onClick={() => {
                        onSelect(item.id);
                        setShowDropdown(false);
                      }}
                    >
                      {item[itemLabelKey]}
                    </button>
                  </li>
                ))}
              </>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}

Dropdown.propTypes = {
  items: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
      [PropTypes.string]: PropTypes.any, // يسمح بأي مفتاح مثل job_name_ar
    })
  ).isRequired,
  selectedId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  onSelect: PropTypes.func.isRequired,
  placeholder: PropTypes.string,
  className: PropTypes.string,
  itemLabelKey: PropTypes.string,
  disabled: PropTypes.bool,
  loading: PropTypes.bool,
  error: PropTypes.string,
  searchable: PropTypes.bool,
  noResultsText: PropTypes.string,
};

export default Dropdown;
