import { login, signup } from './actions'

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ message: string; error: string }> // <--- Тип теперь Promise
}) {
  // Ждем разрешения параметров
  const { error } = await searchParams // <--- Добавили await

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50">
      <div className="w-full max-w-md p-8 bg-white rounded-lg shadow-md">
        <h1 className="text-2xl font-bold mb-6 text-center text-black">B2B Portal Login</h1>
        
        {error && (
          <div className="mb-4 p-3 bg-red-100 text-red-600 rounded text-sm">
            {error}
          </div>
        )}

        <form className="flex flex-col gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700" htmlFor="email">
              Email (Corporate)
            </label>
            <input
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-black focus:border-blue-500 focus:outline-none"
              id="email"
              name="email"
              type="email"
              required
              placeholder="user@company.com"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700" htmlFor="password">
              Password
            </label>
            <input
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-black focus:border-blue-500 focus:outline-none"
              id="password"
              name="password"
              type="password"
              required
            />
          </div>

          <div className="flex gap-2 mt-4">
            <button
              formAction={login}
              className="flex-1 bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition"
            >
              Войти
            </button>
            <button
              formAction={signup}
              className="flex-1 bg-gray-200 text-gray-800 py-2 rounded hover:bg-gray-300 transition"
            >
              Регистрация
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}