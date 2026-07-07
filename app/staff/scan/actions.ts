'use server'

import { createClient } from '@/utils/supabase/server'

export async function getEvents() {
    const supabase = await createClient()
    const { data } = await supabase.from('events').select('id, title').order('created_at', { ascending: false })
    return data || []
}

export async function checkInTicket(ticketId: string, eventId: string) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return { error: 'Not authenticated' }

    if (!eventId) return { error: 'No event selected' }

    // 1. Check ticket and fetch user details
    const { data: ticket, error: ticketError } = await supabase
        .from('tickets')
        .select(`
            *,
            users (
                email,
                full_name
            )
        `)
        .eq('id', ticketId)
        .single()

    if (ticketError || !ticket) {
        return { error: 'Invalid Ticket' }
    }

    if (ticket.event_id !== eventId) {
        return { error: 'Ticket is for a different event!' }
    }

    if (ticket.status === 'used') {
        return { error: 'Ticket already used!' }
    }

    // 2. Insert check-in
    const { error: checkInError } = await supabase
        .from('check_ins')
        .insert({
            ticket_id: ticketId,
            staff_id: user.id
        })

    if (checkInError) {
        if (checkInError.code === '23505') { // unique violation
            return { error: 'Ticket already checked in!' }
        }
        return { error: checkInError.message }
    }

    // Return success along with the attendee's name
    const attendeeName = ticket.users?.full_name || ticket.users?.email || 'Unknown Attendee'

    return { success: true, attendeeName }
}
