import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { icons } from "../constants";

const SearchInput = ({ initialQuery = "", placeholder = "Search" }) => {
  const [query, setQuery] = useState(initialQuery);
  const navigate = useNavigate();
  const location = useLocation();

  const submit = () => {
    if (!query.trim()) {
      window.alert("Please enter a search query");
      return;
    }

    if (location.pathname.startsWith("/search/")) {
      navigate(`/search/${encodeURIComponent(query.trim())}`, { replace: true });
    } else {
      navigate(`/search/${encodeURIComponent(query.trim())}`);
    }
  };

  return (
    <div className="search-wrap">
      <input
        className="search-input"
        value={query}
        placeholder={placeholder}
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") submit();
        }}
      />
      <button type="button" className="search-btn" onClick={submit}>
        <img src={icons.search} alt="search" className="search-icon" />
        Search
      </button>
    </div>
  );
};

export default SearchInput;
