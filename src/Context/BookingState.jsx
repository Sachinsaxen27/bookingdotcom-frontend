// import BookingAPIState from './BookingAPIState'
// import React, { useState } from 'react'
// function BookingState({ children }) {
//     const [OpenTab, setOpenTab] = useState('bus')
//     const [token, settoken] = useState(sessionStorage.getItem('auth-token'))
//     const [DistanceTimeDate, setDistanceTimeDate] = useState({ distance: "", time: "", date: '', from: "", to: "" })
//     const [StoreBusDetails, setStoreBusDetails] = useState()

//     return (

//             <BookingAPIState.Provider value={{ OpenTab, setOpenTab, token, settoken, DistanceTimeDate, setDistanceTimeDate, setStoreBusDetails, StoreBusDetails }}>
//                 {children}
//             </BookingAPIState.Provider>
//     )
// }

// export default BookingState

// import BookingAPIState from './BookingAPIState'
// import React, { useState, useEffect, useCallback, useRef } from 'react'
// import { api } from '../Component/Profile/profileApi'

// const emptyUser = { profile: null, passengers: null, tickets: null }

// function BookingState({ children }) {
//     const [OpenTab, setOpenTab] = useState('bus')
//     const [token, settoken] = useState(sessionStorage.getItem('auth-token'))
//     const [DistanceTimeDate, setDistanceTimeDate] = useState({ distance: "", time: "", date: '', from: "", to: "" })
//     const [StoreBusDetails, setStoreBusDetails] = useState()
//     const [userData, setUserData] = useState(emptyUser)
//     const [apiError, setApiError] = useState('')
//     const tokenRef = useRef(token)
//     tokenRef.current = token

//     // Returns the response, or null if the request failed
//     const request = useCallback(async (path, method, body) => {
//         setApiError('')
//         try {
//             return await api(path, token, method, body)
//         } catch (error) {
//             setApiError(error.message)
//             return null
//         }
//     }, [token])

//     // key is 'profile', 'passengers' or 'tickets'
//     const refresh = useCallback(async (key) => {
//         const data = await request(`/${key}`)
//         // ignore a late response if the user has logged out or changed
//         if (data && tokenRef.current === token) setUserData(old => ({ ...old, [key]: data }))
//     }, [request, token])

//     useEffect(() => {
//         setUserData(emptyUser)
//         if (token) Object.keys(emptyUser).forEach(refresh)
//     }, [token, refresh])

//     // Sends a change, then reloads the list it affects
//     const change = async (key, path, method, body) => {
//         const result = await request(path, method, body)
//         if (result) await refresh(key)
//         return result
//     }
//     const updateProfile = (details) => change('profile', 'user/profile', 'PUT', details)
//     const addPassenger = (passenger) => change('passengers', 'user/passengers', 'POST', passenger)
//     const removePassenger = (id) => change('passengers', `user/passengers/${id}`, 'DELETE')
//     const repayTicket = (id) => change('tickets', `user/tickets/${id}/repay`, 'POST')
//     const rateTicket = (id, rating) => change('tickets', `user/tickets/${id}/rating`, 'POST', { rating })
//     const refreshTickets = () => refresh('tickets')

//     return (
//         <BookingAPIState.Provider value={{
//             OpenTab, setOpenTab, token, settoken, DistanceTimeDate, setDistanceTimeDate, setStoreBusDetails, StoreBusDetails,
//             ...userData, apiError, updateProfile, addPassenger, removePassenger, repayTicket, rateTicket, refreshTickets
//         }}>
//             {children}
//         </BookingAPIState.Provider>
//     )
// }

// export default BookingState

import BookingAPIState from './BookingAPIState'
import React, { useState, useEffect, useCallback, useRef } from 'react'
import { api } from '../Component/Profile/profileApi'

const emptyUser = { profile: null, passengers: null, tickets: null }

function BookingState({ children }) {
    const [OpenTab, setOpenTab] = useState('bus')
    const [token, settoken] = useState(sessionStorage.getItem('auth-token'))
    const [DistanceTimeDate, setDistanceTimeDate] = useState({ distance: "", time: "", date: '', from: "", to: "" })
    const [StoreBusDetails, setStoreBusDetails] = useState()
    const [userData, setUserData] = useState(emptyUser)
    const [apiError, setApiError] = useState('')
    const tokenRef = useRef(token)
    tokenRef.current = token

    // Returns the response, or null if the request failed
    const request = useCallback(async (path, method, body) => {
        console.log(path, method, body, 'request')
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
            passengers: '/passengers',
            tickets: '/tickets',
        };
        console.log(paths,'oath')
        const data = await request(paths[key]);

        // Ignore late responses after logout/token change
        if (data && tokenRef.current === token) {
            setUserData(old => ({
                ...old,
                [key]: data
            }));
        }
    }, [request, token]);

    useEffect(() => {
        setUserData(emptyUser)
        if (token) Object.keys(emptyUser).forEach(refresh)
    }, [token, refresh])

    // Sends a change, then reloads the list it affects
    const change = async (key, path, method, body) => {
        const result = await request(path, method, body)
        if (result) await refresh(key)
        return result
    }
    const updateProfile = (details) => change('profile', 'user/update-profile', 'PUT', details)
    const addPassenger = (passenger) => change('passengers', 'user/add-passenger', 'POST', passenger)
    const removePassenger = (id) => change('passengers', `user/remove-passenger/${id}`, 'DELETE')
    const repayTicket = (id) => change('tickets', `user/repay-ticket/${id}`, 'POST')
    const rateTicket = (id, rating) => change('tickets', `user/rate-ticket/${id}`, 'POST', { rating })
    const refreshTickets = () => refresh('tickets')

    return (
        <BookingAPIState.Provider value={{
            OpenTab, setOpenTab, token, settoken, DistanceTimeDate, setDistanceTimeDate, setStoreBusDetails, StoreBusDetails,
            ...userData, apiError, updateProfile, addPassenger, removePassenger, repayTicket, rateTicket, refreshTickets
        }}>
            {children}
        </BookingAPIState.Provider>
    )
}

export default BookingState