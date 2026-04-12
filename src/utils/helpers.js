/**
 * Helpers.js
 * Manajemen database dummy menggunakan localStorage untuk Fallback saat Backend Offline.
 */

const DB_KEY = "dummy_threads_db";

export const getDummyThreads = () => {
  const data = localStorage.getItem(DB_KEY);
  if (data) return JSON.parse(data);
  
  // Initial seeding
  const initialData = [
    {
      id: "dummy-1",
      content: "Halo ini thread pertama 🔥 #react",
      user: { id: "user-1", username: "ihsan", avatar: "" },
      createdAt: new Date().toISOString(),
      replies: [],
      images: [],
      files: []
    },
    {
      id: "dummy-2",
      content: "Sedang mengerjakan project bootcamp Frontend. Doakan selesai #frontend",
      user: { id: "user-2", username: "budi", avatar: "" },
      createdAt: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
      replies: [
        {
           id: "dummy-rep-1",
           content: "Semangat cuy!",
           user: { id: "dummy-user-123", username: "dummy_user" },
           createdAt: new Date(Date.now() - 1800000).toISOString()
        }
      ],
      images: [],
      files: []
    }
  ];
  localStorage.setItem(DB_KEY, JSON.stringify(initialData));
  return initialData;
};

export const saveDummyThreads = (threads) => {
  localStorage.setItem(DB_KEY, JSON.stringify(threads));
};
