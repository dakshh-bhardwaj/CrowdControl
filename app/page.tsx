import Link from 'next/link'
import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'

export default async function Home() {
  const supabase = await createClient()

  // If already logged in, redirect them to the correct dashboard based on role
  const { data: { user } } = await supabase.auth.getUser()
  if (user) {
    const { data } = await supabase.from('users').select('role').eq('id', user.id).single()
    if (data?.role === 'admin') {
      redirect('/dashboard')
    } else if (data?.role === 'staff') {
      redirect('/staff/scan')
    } else {
      redirect('/user/events')
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-white py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <h1 className="text-4xl font-extrabold text-blue-600 mb-2">
          CrowdPass
        </h1>
        <h2 className="mt-2 text-2xl font-bold text-gray-900">
          Select Your Portal
        </h2>
      </div>

      <div className="mt-10 sm:mx-auto sm:w-full sm:max-w-md space-y-4 px-4">
        <Link
          href="/login?role=admin"
          className="w-full flex items-center justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          Admin Portal
        </Link>
        
        <Link
          href="/login?role=staff"
          className="w-full flex items-center justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          Staff Portal
        </Link>

        <Link
          href="/login?role=attendee"
          className="w-full flex items-center justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          Attendee Portal
        </Link>
      </div>
    </div>
  )
}
