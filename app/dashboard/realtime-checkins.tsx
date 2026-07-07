'use client'

import { createClient } from '@/utils/supabase/client'
import { useEffect, useState } from 'react'

export default function RealtimeCheckins({ initialCheckins }: { initialCheckins: any[] }) {
    const [checkins, setCheckins] = useState(initialCheckins)
    const supabase = createClient()

    useEffect(() => {
        const channel = supabase
            .channel('check_ins_db_changes')
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'check_ins',
                },
                (payload) => {
                    setCheckins((current) => [...current, payload.new])
                }
            )
            .subscribe()

        return () => {
            supabase.removeChannel(channel)
        }
    }, [supabase])

    return (
        <div className="bg-white shadow overflow-hidden sm:rounded-lg mt-6">
            <div className="px-4 py-5 sm:px-6">
                <h3 className="text-lg leading-6 font-medium text-gray-900">
                    Recent Check-ins
                </h3>
                <p className="mt-1 max-w-2xl text-sm text-gray-500">
                    Live feed of attendees checking in.
                </p>
            </div>
            <div className="border-t border-gray-200">
                <ul role="list" className="divide-y divide-gray-200">
                    {checkins.map((checkin) => (
                        <li key={checkin.id} className="px-4 py-4 sm:px-6">
                            <div className="flex items-center justify-between">
                                <p className="text-sm font-medium text-indigo-600 truncate">
                                    Ticket ID: {checkin.ticket_id}
                                </p>
                                <div className="ml-2 flex-shrink-0 flex">
                                    <p className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                                        Checked In
                                    </p>
                                </div>
                            </div>
                            <div className="mt-2 sm:flex sm:justify-between">
                                <div className="sm:flex">
                                    <p className="flex items-center text-sm text-gray-500">
                                        Time: {new Date(checkin.timestamp).toLocaleString()}
                                    </p>
                                </div>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    )
}
