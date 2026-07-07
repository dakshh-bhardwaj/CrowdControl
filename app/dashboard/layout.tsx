import { signout } from '@/app/login/actions'
import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const supabase = await createClient()

    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login')
    }

    const { data: userData } = await supabase.from('users').select('role').eq('id', user.id).single()
    if (userData?.role !== 'admin') {
        redirect('/login?error=Unauthorized')
    }

    return (
        <div className="min-h-screen bg-gray-50 font-sans">
            <nav className="bg-blue-600 shadow-md sticky top-0 z-40">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16">
                        <div className="flex">
                            <div className="flex-shrink-0 flex items-center">
                                <h1 className="text-xl font-extrabold text-white tracking-tight">Admin Dashboard</h1>
                            </div>
                            <div className="hidden sm:ml-8 sm:flex sm:space-x-4 items-center">
                                <a href="/dashboard" className="text-blue-100 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors">Events</a>
                                <a href="/dashboard/scan" className="text-blue-100 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors">Scanner</a>
                            </div>
                        </div>
                        <div className="flex items-center space-x-4">
                            <span className="text-sm text-blue-200 hidden sm:block">{user.email}</span>
                            <form action={signout}>
                                <button
                                    type="submit"
                                    className="text-sm text-white hover:text-blue-200 font-semibold transition-colors bg-blue-700 hover:bg-blue-800 px-4 py-2 rounded-lg shadow-sm"
                                >
                                    Sign Out
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </nav>
            {/* Mobile Nav */}
            <div className="sm:hidden bg-blue-700 px-2 pt-2 pb-3 space-y-1">
                <a href="/dashboard" className="text-blue-100 hover:text-white block px-3 py-2 rounded-md text-base font-medium">Events</a>
                <a href="/dashboard/scan" className="text-blue-100 hover:text-white block px-3 py-2 rounded-md text-base font-medium">Scanner</a>
            </div>
            <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
                {children}
            </main>
        </div>
    )
}
