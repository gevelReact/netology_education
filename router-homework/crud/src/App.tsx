import { BrowserRouter, Route, Routes } from "react-router";
import PostCreate from "./pages/PostCreate";
import PostList from "./pages/PostList";
import PostView from "./pages/PostView";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PostList />} />
        <Route path="/posts/new" element={<PostCreate />} />
        <Route path="/posts/:postId" element={<PostView />} />
      </Routes>
    </BrowserRouter>
  );
}
