'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'
import { QRCodeSVG } from 'qrcode.react'

export default function TicketsListScreen() {
    const [tickets, setTickets] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const supabase = createClient()

    useEffect(() => {
        async function fetchTickets() {
            setLoading(true)
            const { data: { user } } = await supabase.auth.getUser()
            if (user) {
                const { data, error } = await supabase
                    .from('tickets')
                    .select(`
                        *,
                        events (
                            title,
                            location,
                            date
                        )
                    `)
                    .eq('user_id', user.id)

                if (data) setTickets(data)
            }
            setLoading(false)
        }
        fetchTickets()
    }, [supabase])

    if (loading) {
        return <div className="text-center py-20 text-gray-500">Loading tickets...</div>
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-end mb-6">
                <div>
                    <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">My Tickets</h2>
                    <p className="text-gray-500 mt-1">Present your QR code at the entrance.</p>
                </div>
            </div>

            {tickets.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-200">
                    <p className="text-gray-500 text-lg">You don't have any tickets yet.</p>
                </div>
            ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {tickets.map((item) => (
                        <div key={item.id} className="relative bg-white rounded-[2rem] shadow-sm hover:shadow-2xl p-8 border border-gray-100 flex flex-col items-center text-center transition-all duration-300 overflow-hidden group">
                            
                            {/* Decorative Top Banner */}
                            <div className="absolute top-0 left-0 w-full h-4 bg-gradient-to-r from-indigo-500 to-purple-500"></div>
                            
                            <h3 className="text-2xl font-black text-gray-900 mb-2 mt-4 tracking-tight">{item.events?.title || 'Event'}</h3>
                            <div className="text-indigo-600 font-semibold mb-1">
                                {new Date(item.events?.date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                            </div>
                            <p className="text-gray-500 mb-8 text-sm">{item.events?.location}</p>
                            
                            <div className="bg-white p-5 rounded-2xl shadow-[inset_0_2px_10px_rgba(0,0,0,0.05)] border border-gray-100 mb-6 group-hover:scale-105 transition-transform duration-300">
                                <QRCodeSVG value={item.id} size={180} level="H" includeMargin={false} />
                            </div>
                            
                            <div className="mt-auto pt-4 border-t border-dashed border-gray-200 w-full">
                                <p className="text-[10px] text-gray-400 font-mono tracking-widest uppercase">
                                    TKT-{item.id.split('-')[0]}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}
