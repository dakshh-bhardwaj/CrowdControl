'use client'

import { useEffect, useState, useRef } from 'react'
import { Html5QrcodeScanner } from 'html5-qrcode'
import { checkInTicket, getEvents } from '@/app/staff/scan/actions'

export default function StaffScanner() {
    const [scanResult, setScanResult] = useState<string | null>(null)
    const [status, setStatus] = useState<{type: 'success' | 'error' | null, message: string}>({ type: null, message: '' })
    
    const [events, setEvents] = useState<{id: string, title: string}[]>([])
    const [selectedEventId, setSelectedEventId] = useState<string>('')
    
    const scannerRef = useRef<Html5QrcodeScanner | null>(null)
    const isMounted = useRef(false)

    useEffect(() => {
        getEvents().then(setEvents)
    }, [])

    useEffect(() => {
        if (!selectedEventId) return;

        // Prevent double initialization in React Strict Mode
        if (isMounted.current) return;
        isMounted.current = true;

        scannerRef.current = new Html5QrcodeScanner(
            "reader",
            { fps: 10, qrbox: {width: 250, height: 250} },
            false
        )
    
        scannerRef.current.render(onScanSuccess, onScanFailure)

        return () => {
            isMounted.current = false;
            scannerRef.current?.clear().catch(error => console.error("Failed to clear scanner", error))
        }
    }, [selectedEventId])

    async function onScanSuccess(decodedText: string) {
        if (scanResult) return // Prevent multiple scans
        setScanResult(decodedText)
        setStatus({ type: null, message: 'Processing...' })
        
        // Pause scanner visual
        scannerRef.current?.pause(true)

        const result = await checkInTicket(decodedText, selectedEventId)
        
        if (result.error) {
            setStatus({ type: 'error', message: result.error })
        } else if (result.success) {
            setStatus({ type: 'success', message: `Checked in successfully: ${result.attendeeName}` })
        }
    }

    function onScanFailure(error: any) {
        // handle scan failure, usually better to ignore and keep scanning
    }

    function resetScanner() {
        setScanResult(null)
        setStatus({ type: null, message: '' })
        scannerRef.current?.resume()
    }

    return (
        <div className="flex flex-col items-center max-w-lg mx-auto mt-4">
            <div className="text-center mb-6">
                <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Scan Ticket</h2>
                <p className="text-gray-500 mt-2">Choose an event to begin scanning.</p>
            </div>
            
            <div className="w-full mb-6">
                <select 
                    className="w-full p-3 border border-gray-300 rounded-xl shadow-sm focus:ring-blue-500 focus:border-blue-500 text-gray-900 bg-white"
                    value={selectedEventId}
                    onChange={(e) => setSelectedEventId(e.target.value)}
                    disabled={!!selectedEventId}
                >
                    <option value="" className="text-gray-900">-- Select Event --</option>
                    {events.map(ev => (
                        <option key={ev.id} value={ev.id} className="text-gray-900">{ev.title}</option>
                    ))}
                </select>
                {selectedEventId && (
                    <button 
                        onClick={() => window.location.reload()}
                        className="mt-2 text-sm text-blue-600 hover:underline"
                    >
                        Change Event
                    </button>
                )}
            </div>

            {selectedEventId && (
                <div className="w-full bg-white rounded-3xl shadow-xl p-2 mb-6 border border-gray-100 overflow-hidden relative">
                    <div id="reader" className="w-full rounded-2xl overflow-hidden"></div>
                    {/* Scanner overlay effect */}
                    {!scanResult && (
                        <div className="absolute inset-0 pointer-events-none border-[6px] border-emerald-500/20 rounded-3xl z-10 animate-pulse"></div>
                    )}
                </div>
            )}

            {status.message && (
                <div className={`w-full p-6 rounded-2xl shadow-sm text-center font-medium animate-in slide-in-from-bottom-4 duration-300 ${
                    status.type === 'success' ? 'bg-emerald-50 border border-emerald-200 text-emerald-800' :
                    status.type === 'error' ? 'bg-red-50 border border-red-200 text-red-800' :
                    'bg-gray-50 border border-gray-200 text-gray-800'
                }`}>
                    <div className="flex items-center justify-center mb-2">
                        {status.type === 'success' && <svg className="w-8 h-8 text-emerald-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
                        {status.type === 'error' && <svg className="w-8 h-8 text-red-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
                        <p className="text-xl font-bold">{status.message}</p>
                    </div>
                    
                    {scanResult && status.type && (
                        <button 
                            onClick={resetScanner}
                            className={`mt-6 w-full py-3 px-4 rounded-xl text-white font-bold text-lg shadow-md transition-all hover:scale-[1.02] ${
                                status.type === 'success' ? 'bg-emerald-600 hover:bg-emerald-700 hover:shadow-emerald-500/30' : 'bg-gray-900 hover:bg-gray-800'
                            }`}
                        >
                            Scan Next Ticket
                        </button>
                    )}
                </div>
            )}
        </div>
    )
}
