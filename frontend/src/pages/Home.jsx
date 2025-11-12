import { Link } from "react-router-dom";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col justify-center items-center bg-gradient-to-br from-purple-900 to-gray-900 text-white">
      <h1 className="text-4xl font-bold mb-4">Welcome to Tech-App Quiz</h1>
      <p className="mb-6 text-lg">Sign in or Sign up to continue</p>
      <div className="flex gap-4">
        <Link
          to="/signin"
          className="bg-purple-700 hover:bg-purple-600 px-6 py-3 rounded-lg"
        >
          Sign In
        </Link>
        <Link
          to="/signup"
          className="bg-purple-700 hover:bg-purple-600 px-6 py-3 rounded-lg"
        >
          Sign Up
        </Link>
      </div>
    </div>
  );
}
