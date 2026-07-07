'use client'

import { createClient } from '@/utils/supabase/client'
import { useState } from 'react'

export default function CreateEventForm() {
    const [loading, setLoading] = useState(false)
    const supabase = createClient()

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()
        setLoading(true)

        const formData = new FormData(e.currentTarget)
        const title = formData.get('title') as string
        const location = formData.get('location') as string
        const date = formData.get('date') as string

        // Convert date string to ISO if needed, or let Supabase handle if format is correct
        // HTML datetime-local: YYYY-MM-DDTHH:MM
        const isoDate = new Date(date).toISOString()

        const { error } = await supabase
            .from('events')
            .insert({
                title,
                location,
                date: isoDate
            })

        if (error) {
            alert('Error creating event: ' + error.message)
        } else {
            alert('Event created!')
            // Reset form or refresh list
            window.location.reload()
        }
        setLoading(false)
    }

    return (
        <div className="bg-white shadow sm:rounded-lg mb-6 p-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Create New Event</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700">Title</label>
                    <input name="title" required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-gray-900 bg-white" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Location</label>
                    <input name="location" required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-gray-900 bg-white" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Date & Time</label>
                    <input name="date" type="datetime-local" required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-gray-900 bg-white" />
                </div>
                <button type="submit" disabled={loading} className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none">
                    {loading ? 'Creating...' : 'Create Event'}
                </button>
            </form>
        </div>
    )
}
