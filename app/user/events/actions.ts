'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function buyTicket(eventId: string) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return { error: 'Not authenticated' }
    }

    const { error } = await supabase
        .from('tickets')
        .insert({
            event_id: eventId,
            user_id: user.id,
            status: 'valid'
        })

    if (error) {
        console.error('Buy ticket error:', error)
        return { error: error.message }
    }

    revalidatePath('/user/tickets')
    return { success: true }
}
