import { useEffect } from "react";
import { useParams } from "react-router-dom";

import useAppwrite from "../lib/useAppwrite";
import { searchPosts } from "../lib/appwrite";
import { EmptyState, SearchInput, VideoCard } from "../components";

const SearchPage = () => {
  const { query = "" } = useParams();
  const decodedQuery = decodeURIComponent(query);
  const { data: posts, refetch } = useAppwrite(() => searchPosts(decodedQuery));

  useEffect(() => {
    refetch();
  }, [decodedQuery, refetch]);

  return (
    <main className="page dashboard-layout">
      <header className="search-results-header">
        <p className="page-kicker">Search results</p>
        <h1 className="page-title">{decodedQuery}</h1>
        <p className="page-copy">Focused results for project media and operational references.</p>
      </header>

      <SearchInput initialQuery={decodedQuery} />

      <section className="list">
        {posts.length ? (
          posts.map((item) => (
            <VideoCard
              key={item.$id}
              title={item.title}
              thumbnail={item.thumbnail}
              video={item.video}
              creator={item.creator?.username || "Unknown"}
              avatar={item.creator?.avatar || ""}
            />
          ))
        ) : (
          <EmptyState title="No Videos Found" subtitle="No videos found for this search query" />
        )}
      </section>
    </main>
  );
};

export default SearchPage;
