import { signout } from '@/app/login/actions'
import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import Link from 'next/link'

export default async function UserLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login')
    }

    return (
        <div className="min-h-screen bg-gray-50 pb-16 md:pb-0 font-sans selection:bg-indigo-500 selection:text-white">
            {/* Top Navbar */}
            <nav className="bg-white/70 backdrop-blur-lg border-b border-gray-200 sticky top-0 z-40">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16 items-center">
                        <h1 className="text-xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 tracking-tight">Attendee Portal</h1>
                        <form action={signout}>
                            <button type="submit" className="text-sm font-semibold text-gray-500 hover:text-indigo-600 transition-colors bg-gray-100 hover:bg-indigo-50 px-4 py-2 rounded-full">
                                Sign Out
                            </button>
                        </form>
                    </div>
                </div>
            </nav>

            {/* Main Content */}
            <main className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                {children}
            </main>

            {/* Bottom Tab Bar for Mobile / Sticky Bottom for Desktop */}
            <div className="fixed bottom-0 w-full bg-white/80 backdrop-blur-xl border-t border-gray-200 flex justify-around p-2 pb-safe md:relative md:max-w-4xl md:mx-auto md:bg-transparent md:border-none md:justify-start md:space-x-4 md:mt-4 z-50">
                <Link href="/user/events" className="group flex flex-col items-center p-2 text-gray-500 hover:text-indigo-600 transition-colors md:flex-row md:bg-white md:px-6 md:py-3 md:rounded-xl md:shadow-sm md:hover:shadow-md md:border md:border-gray-100">
                    <svg className="w-6 h-6 mb-1 md:mr-2 md:mb-0 group-hover:scale-110 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span className="text-[10px] uppercase font-bold tracking-wider md:text-sm md:tracking-normal md:capitalize">Events</span>
                </Link>
                <Link href="/user/tickets" className="group flex flex-col items-center p-2 text-gray-500 hover:text-indigo-600 transition-colors md:flex-row md:bg-white md:px-6 md:py-3 md:rounded-xl md:shadow-sm md:hover:shadow-md md:border md:border-gray-100">
                    <svg className="w-6 h-6 mb-1 md:mr-2 md:mb-0 group-hover:scale-110 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                    </svg>
                    <span className="text-[10px] uppercase font-bold tracking-wider md:text-sm md:tracking-normal md:capitalize">Tickets</span>
                </Link>
            </div>
        </div>
    )
}
