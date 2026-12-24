
import BookingAPIState from './BookingAPIState'
import React, { useState, useEffect, useCallback, useRef } from 'react'
import { api } from '../Component/Profile/profileApi'
import { getMyBookings, cancelBooking } from '../Utills/seatApi'

const emptyUser = { profile: null, passengers: null, tickets: null }

// backend booking -> the shape your ticket list uses
const toTicket = (b) => ({
    id: b.bookingId,
    mode: 'bus',
    from: b.journey?.source,
    to: b.journey?.destination,
    date: b.journey?.departureDate?.slice(0, 10),
    dep: b.journey?.departureTime || '--',
    arr: b.journey?.arrivalTime || '--',
    duration: '',
    operator: '',
    type: '',
    amount: b.pricing?.totalAmount,
    status: b.bookingStatus?.toLowerCase(),
    reason: ['PENDING', 'FAILED'].includes(b.bookingStatus) ? 'payment' : undefined,
    cancellationId: b.cancellationId,
    refundAmount: b.refundAmount,
})

function BookingState({ children }) {
    const [OpenTab, setOpenTab] = useState('bus')
    const [token, settoken] = useState(sessionStorage.getItem('auth-token'))
    const [DistanceTimeDate, setDistanceTimeDate] = useState(() => {
        try {
            const saved = JSON.parse(sessionStorage.getItem('trip-details'));
            if (saved) return saved;
        } catch {
            // ignore bad stored data
        }
        return { distance: '', time: '', date: '', from: '', to: '' };
    });

    useEffect(() => {
        sessionStorage.setItem('trip-details', JSON.stringify(DistanceTimeDate));
    }, [DistanceTimeDate]);

    const [StoreBusDetails, setStoreBusDetails] = useState()
    const [userData, setUserData] = useState(emptyUser)
    const [apiError, setApiError] = useState('')
    const tokenRef = useRef(token)
    tokenRef.current = token

    // Returns the response, or null if the request failed
    const request = useCallback(async (path, method, body) => {
        setApiError('')
        try {
            return await api(path, token, method, body)
        } catch (error) {
            setApiError(error.message)
            return null
        }
    }, [token])

    const refresh = useCallback(async (key) => {
        const paths = {
            profile: '/user/fetch-user-info',
            passengers: '/user/passengers',
        };
        const data = await request(paths[key]);

        // Ignore late responses after logout/token change
        if (data && tokenRef.current === token) {
            setUserData(old => ({ ...old, [key]: data }));
        }
    }, [request, token]);

    // ticket history comes from the seat-booking backend
    const refreshTickets = useCallback(async () => {
        if (!token) return
        setApiError('')
        try {
            const data = await getMyBookings()
            if (tokenRef.current === token) {
                setUserData(old => ({ ...old, tickets: data.bookings.map(toTicket) }))
            }
        } catch (error) {
            setApiError(error.message)
        }
    }, [token])

    useEffect(() => {
        setUserData(emptyUser)
        if (!token) return
        refresh('profile')
        refresh('passengers')
        refreshTickets()
    }, [token, refresh, refreshTickets])

    // Sends a change, then reloads the list it affects
    const change = async (key, path, method, body) => {
        const result = await request(path, method, body)
        if (result) await (key === 'tickets' ? refreshTickets() : refresh(key))
        return result
    }
    const updateProfile = (details) => change('profile', '/user/update-profile', 'PUT', details)
    const addPassenger = (passenger) => change('passengers', '/user/add-passenger', 'POST', passenger)
    const updatePassenger = (passenger) => change('passengers', `/user/update-passenger/${id}`, '"PUT', passenger)
    const removePassenger = (id) => change('passengers', `/user/remove-passenger/${id}`, 'DELETE')
    const repayTicket = (id) => change('tickets', `/user/repay-ticket/${id}`, 'POST')
    const rateTicket = (id, rating) => change('tickets', `/user/rate-ticket/${id}`, 'POST', { rating })
    const cancelTicket = async (id) => {
        setApiError('')
        try {
            const result = await cancelBooking(id)
            await refreshTickets()
            return result
        } catch (error) {
            setApiError(error.message)
            return null
        }
    }
    return (
        <BookingAPIState.Provider value={{
            OpenTab, setOpenTab, token, settoken, DistanceTimeDate, setDistanceTimeDate, setStoreBusDetails, StoreBusDetails,
            ...userData, apiError, updateProfile, addPassenger, removePassenger, repayTicket, rateTicket, refreshTickets,cancelTicket,updatePassenger
        }}>
            {children}
        </BookingAPIState.Provider>
    )
}

export default BookingState