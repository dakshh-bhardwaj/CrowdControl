import { createClient } from '@/utils/supabase/server'
import RealtimeCheckins from './realtime-checkins'
import CreateEventForm from './create-event'
import { redirect } from 'next/navigation'

export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
    const supabase = await createClient()

    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
        return redirect('/login')
    }

    // Fetch initial check-ins
    const { data: checkIns } = await supabase
        .from('check_ins')
        .select('*')
        .order('timestamp', { ascending: false })
        .limit(10)

    // Fetch stats (total attendees)
    const { count: totalAttendees } = await supabase
        .from('users')
        .select('*', { count: 'exact', head: true })
        .eq('role', 'attendee')

    // Fetch stats (total events)
    const { count: totalEvents } = await supabase
        .from('events')
        .select('*', { count: 'exact', head: true })

    return (
        <div className="min-h-screen bg-gray-100 p-8">
            <div className="max-w-7xl mx-auto">
                <h1 className="text-3xl font-bold text-gray-900 mb-8">Admin Dashboard</h1>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {/* Stats Card */}
                    <div className="bg-white overflow-hidden shadow rounded-lg">
                        <div className="px-4 py-5 sm:p-6">
                            <dt className="text-sm font-medium text-gray-500 truncate">
                                Total Attendees registered
                            </dt>
                            <dd className="mt-1 text-3xl font-semibold text-gray-900">
                                {totalAttendees || 0}
                            </dd>
                        </div>
                    </div>

                    <div className="bg-white overflow-hidden shadow rounded-lg">
                        <div className="px-4 py-5 sm:p-6">
                            <dt className="text-sm font-medium text-gray-500 truncate">
                                Events Created
                            </dt>
                            <dd className="mt-1 text-3xl font-semibold text-gray-900">
                                {totalEvents || 0}
                            </dd>
                        </div>
                    </div>
                </div>

                <div className="mt-8">
                    <CreateEventForm />
                </div>

                <RealtimeCheckins initialCheckins={checkIns || []} />
            </div>
        </div>
    )
}
