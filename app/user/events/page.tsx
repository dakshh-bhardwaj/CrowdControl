'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'
import { buyTicket } from './actions'

export default function EventsListScreen() {
    const [events, setEvents] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [message, setMessage] = useState('')
    const supabase = createClient()

    useEffect(() => {
        async function fetchEvents() {
            setLoading(true)
            const { data, error } = await supabase
                .from('events')
                .select('*')
                .order('date', { ascending: true })

            if (data) setEvents(data)
            setLoading(false)
        }
        fetchEvents()
    }, [supabase])

    async function handleBuyTicket(eventId: string) {
        const res = await buyTicket(eventId)
        if (res.error) {
            setMessage('Error: ' + res.error)
        } else {
            setMessage('Ticket purchased successfully! Check "My Tickets".')
        }
    }

    if (loading) {
        return <div className="text-center py-20 text-gray-500">Loading events...</div>
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-end mb-6">
                <div>
                    <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Available Events</h2>
                    <p className="text-gray-500 mt-1">Discover and book your next experience.</p>
                </div>
            </div>

            {message && (
                <div className="bg-indigo-50 border border-indigo-100 text-indigo-700 p-4 rounded-xl flex items-center shadow-sm" role="alert">
                    <svg className="w-5 h-5 mr-3 text-indigo-500" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"></path></svg>
                    <p className="font-medium">{message}</p>
                </div>
            )}
            
            {events.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-200">
                    <p className="text-gray-500 text-lg">No upcoming events found.</p>
                </div>
            ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {events.map((item) => (
                        <div key={item.id} className="group bg-white rounded-3xl shadow-sm hover:shadow-xl p-6 border border-gray-100 transition-all duration-300 flex flex-col hover:-translate-y-1 relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-bl-full -z-10 group-hover:bg-indigo-100 transition-colors"></div>
                            
                            <h3 className="text-2xl font-bold text-gray-900 mb-2 leading-tight">{item.title}</h3>
                            
                            <div className="flex items-center text-gray-500 text-sm mt-4 mb-2">
                                <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                <span>{new Date(item.date).toLocaleDateString()} • {new Date(item.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                            </div>
                            
                            <div className="flex items-center text-gray-500 text-sm mb-6">
                                <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                                <span>{item.location}</span>
                            </div>

                            <div className="mt-auto pt-4 border-t border-gray-50">
                                <button
                                    onClick={() => handleBuyTicket(item.id)}
                                    className="w-full bg-gray-900 text-white py-3 px-4 rounded-xl hover:bg-indigo-600 transition-all duration-300 font-semibold shadow-md hover:shadow-indigo-500/30 flex justify-center items-center group-hover:scale-[1.02]"
                                >
                                    Get Ticket
                                    <svg className="w-4 h-4 ml-2 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}
