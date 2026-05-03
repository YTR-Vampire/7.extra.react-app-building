import { useEffect, useState } from "react";

type Post = Readonly<{ id: number; title: string; body: string; userId: number }>;
type Comment = Readonly<{ id: number; postId: number; name: string; email: string; body: string }>;
type Author = Readonly<{ id: number; name: string; username: string; email: string }>;

export function Card() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [searchQuery, setSearchQuery] = useState(""); // Search box state
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [author, setAuthor] = useState<Author | null>(null); // Author state
  const [comments, setComments] = useState<Comment[]>([]);
  const [loadingComments, setLoadingComments] = useState<boolean>(false);

  // Load all posts
  useEffect(() => {
    fetch("https://jsonplaceholder.typicode.com/posts")
      .then((r) => r.json())
      .then((data) => setPosts(data));
  }, []);

  // Load comments AND author when selectedPost changes
  useEffect(() => {
    if (!selectedPost) {
      setAuthor(null);
      setComments([]);
      return;
    }

    setLoadingComments(true);

    // Fetch Comments
    fetch(`https://jsonplaceholder.typicode.com/posts/${selectedPost.id}/comments`)
      .then((r) => r.json())
      .then((data) => {
        setComments(data);
        setLoadingComments(false);
      });

    // Fetch Author
    fetch(`https://jsonplaceholder.typicode.com/users/${selectedPost.userId}`)
      .then((r) => r.json())
      .then((data) => setAuthor(data));
  }, [selectedPost?.id, selectedPost?.userId]);

  // Filter posts based on search box
  const filteredPosts = posts.filter((p) =>
    p.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex gap-8 p-6 bg-gray-50 min-h-screen font-sans text-gray-900">
      {/* Left side: List with Search */}
      <div className="w-1/3 bg-white shadow-md rounded-lg overflow-hidden border border-gray-200 flex flex-col">
        <div className="p-4 bg-blue-600">
          <h2 className="text-white font-bold text-lg mb-2">Posts</h2>
          <input
            type="text"
            placeholder="Search posts..."
            className="w-full p-2 rounded bg-white/10 text-white placeholder-blue-200 border border-blue-400 focus:outline-none focus:ring-2 focus:ring-white/50 transition-all"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <ul className="flex-1 overflow-y-auto max-h-[75vh]">
          {filteredPosts.length > 0 ? (
            filteredPosts.map((p) => (
              <li
                key={p.id}
                onClick={() => setSelectedPost(p)}
                className={`p-4 border-b border-gray-100 cursor-pointer transition-colors hover:bg-blue-50 
                  ${selectedPost?.id === p.id ? "bg-blue-100 border-l-4 border-l-blue-600" : ""}`}
              >
                <p className="text-sm font-medium capitalize">{p.title}</p>
              </li>
            ))
          ) : (
            <p className="p-4 text-gray-400 italic">No posts found</p>
          )}
        </ul>
      </div>

      {/* Right side: Detail Panel */}
      <div className="w-2/3 bg-white shadow-md rounded-lg p-8 border border-gray-200">
        {!selectedPost ? (
          <div className="h-full flex items-center justify-center text-gray-400 italic">
            Select a post to view discussion
          </div>
        ) : (
          <div className="animate-fadeIn">
            {/* Back to List Button */}
            <button
              onClick={() => setSelectedPost(null)}
              className="mb-4 text-sm font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1 cursor-pointer"
            >
              ← Back to list
            </button>

            <h1 className="text-2xl font-bold mb-2 capitalize">{selectedPost.title}</h1>
            
            {/* Show Post Author */}
            {author && (
              <div className="mb-6 flex items-center gap-2 text-sm text-gray-500">
                <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-bold">
                  By {author.name}
                </span>
                <span>(@{author.username})</span>
              </div>
            )}

            <p className="text-gray-600 leading-relaxed mb-8 border-b border-gray-100 pb-8">
              {selectedPost.body}
            </p>

            <h3 className="text-lg font-bold mb-4">Comments</h3>
            {loadingComments ? (
              <p className="text-blue-500 animate-pulse">Loading comments...</p>
            ) : (
              <div className="space-y-4">
                {comments.map((c) => (
                  <div key={c.id} className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-bold text-sm text-blue-800">{c.name}</span>
                      <span className="text-xs text-gray-400">{c.email}</span>
                    </div>
                    <p className="text-sm text-gray-700 italic">"{c.body}"</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}