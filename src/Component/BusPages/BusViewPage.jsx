import React, { useContext, useEffect, useMemo, useState } from 'react'
import BookingAPIState from '../../Context/BookingAPIState'
import { FaArrowRight, FaFilter, FaTimes, FaBus, FaRegClock, FaTag } from "react-icons/fa";
import Loading from '../../Modal/Loading';
import Button from '../../Modal/Button'
import BusSeatPage from './BusSeatPage';
import { TimeCalculation } from '../../Utills/CommanFunction';

const TYPE_FILTERS = ['AC', 'Non-AC', 'Seater', 'Sleeper']
const AMENITY_FILTERS = ["CCTV", "Charging Point", "Emergency Exit", "GPS", "Water Bottle", "Blanket"]

const toMinutes = (t = '00:00') => {
    const [h, m] = t.split(':').map(Number)
    return h * 60 + m
}

// converts one bus from sessionStorage ('bus-results') into the shape this page + BusSeatPage use
const normalizeBus = (b, from, to) => {
    const dep = toMinutes(b.departureTime)
    const arr = toMinutes(b.arrivalTime)
    const durationMin = (arr - dep + 1440) % 1440 // trips are always under 24h
    return {
        ...b,
        _id: b.busId ?? b._id, // the real bus id
        busname: b.operator,
        busnumber: b.busNumber,
        busoperator: b.operatorType,
        bustype: b.busType === 'Seater/Sleeper' ? 'Seater+Sleeper' : b.busType,
        busac: b.busAc,
        bustotalseat: b.busTotalSeat,
        sleeperSeats: b.busSleeperSeat,
        seaterSeats: b.busSittingSeat,
        busavailableseat: b.busTotalSeat, // no booked count in the bus schema yet
        busbookedseat: 0,
        departuretime: b.departureTime,
        arrivaltime: b.arrivalTime,
        nextDay: arr < dep, // arrives after midnight
        duration: durationMin * 60, // seconds
        cityfrom: from,
        cityto: to,
    }
}

// const getBusPriceDisplay = (bus) => {
//     if (bus?.bustype === "Seater+Sleeper") {
//         const prices = [bus?.bussittingprice , bus?.bussleeperprice ].filter(Boolean);
//         if (prices.length === 0) return 0;
//         const minPrice = Math.min(...prices);
//         const maxPrice = Math.max(...prices);
//         return minPrice === maxPrice ? minPrice : `${minPrice} - ${maxPrice}`;
//     }
//     if (bus?.bustype === "Seater") return bus?.bussittingprice;
//     return bus?.bussleeperprice;
// };
const getBusPriceDisplay = (bus) => {
    const distance = Number(bus?.totalDistanceKm || 0);
    const sittingPrice =
        Number(bus?.bussittingprice || 0) * distance;

    const sleeperPrice =
        Number(bus?.bussleeperprice || 0) * distance;
    if (distance <= 0) return 10;

    if (bus?.bustype === "Seater + Sleeper") {
        const minPrice = Math.min(sittingPrice, sleeperPrice);
        const maxPrice = Math.max(sittingPrice, sleeperPrice);

        return minPrice === maxPrice
            ? minPrice.toFixed(2)
            : `${Math.ceil(minPrice)} - ${Math.ceil(maxPrice)}`;
    }

    if (bus?.bustype === "Seater") {
        return sittingPrice.toFixed(2);
    }

    if (bus?.bustype === "Sleeper") {
        return sleeperPrice.toFixed(2);
    }

    return 10;
};
const checkboxLabelClass = `flex items-center gap-2 w-fit px-3 py-1.5 rounded-md border border-gray-300 bg-white
    shadow-sm cursor-pointer select-none transition-colors duration-150
    hover:border-gray-400 hover:bg-gray-50
    has-checked:bg-blue-50 has-checked:border-blue-400 has-checked:text-blue-700`

function BusViewPage() {
    const context = useContext(BookingAPIState)
    const { DistanceTimeDate } = context

    const [Isloading, setIsloading] = useState(true)
    const [BusDetails, setBusDetails] = useState([])
    const [typeFilters, setTypeFilters] = useState([])
    const [busAmenities, setBusAmenities] = useState([])
    const [showFilter, setShowFilter] = useState(false) // controls mobile filter visibility

    const [selectedBus, setSelectedBus] = useState(null)
    const [isSeatModalOpen, setIsSeatModalOpen] = useState(false)

    // read the buses saved in sessionStorage
    useEffect(() => {
        setIsloading(true)
        try {
            const parsed = JSON.parse(sessionStorage.getItem('bus-results') || '[]')
            // works whether you stored the buses array or the whole busroute response
            const list = Array.isArray(parsed) ? (parsed[0]?.buses ?? parsed) : (parsed?.buses ?? [])
            const buses = list
                .map((b) => normalizeBus(b, DistanceTimeDate?.from, DistanceTimeDate?.to))
                .sort((a, b) => toMinutes(a.departuretime) - toMinutes(b.departuretime))
            setBusDetails(buses)
        } catch (error) {
            setBusDetails([])
        }
        setIsloading(false)
    }, [DistanceTimeDate])

    const toggleValue = (setter) => (e) => {
        const { value, checked } = e.target
        setter((prev) => (checked ? [...prev, value] : prev.filter((item) => item !== value)))
    }

    // apply the filter panel
    const visibleBuses = useMemo(() => {
        const wantsAc = typeFilters.includes('AC')
        const wantsNonAc = typeFilters.includes('Non-AC')
        const wantsSeater = typeFilters.includes('Seater')
        const wantsSleeper = typeFilters.includes('Sleeper')

        return BusDetails.filter((bus) => {
            if (wantsAc !== wantsNonAc && (wantsAc ? !bus.busac : bus.busac)) return false
            if (wantsSeater !== wantsSleeper) {
                const needed = wantsSeater ? 'Seater' : 'Sleeper'
                if (!bus.bustype?.includes(needed)) return false
            }
            if (busAmenities.length && !busAmenities.every((a) => bus.busamenities?.includes(a))) return false
            return true
        })
    }, [BusDetails, typeFilters, busAmenities])

    const handleViewSeats = (bus) => {
        sessionStorage.removeItem("SelectedSeatDetails")
        setSelectedBus(bus)
        setIsSeatModalOpen(true)
    }

    const closeSeatModal = () => {
        setIsSeatModalOpen(false)
        // clear selectedBus after the close animation finishes
        setTimeout(() => setSelectedBus(null), 300)
    }
    return (
        <>
            {Isloading ? <Loading text='Finding your bus' />
                : <div className='py-3 px-2 max-w-11/12 lg:w-[75%] m-auto rounded-lg'>
                    <div className='bg-white/80 py-4 px-2 flex gap-2 rounded-lg border-b mb-2 items-center'>
                        {DistanceTimeDate?.from}<FaArrowRight />{DistanceTimeDate?.to}
                    </div>

                    {/* Mobile-only Filter toggle button */}
                    <button
                        onClick={() => setShowFilter((prev) => !prev)}
                        className='lg:hidden flex items-center gap-2 mb-2 px-3 py-2 bg-white border border-gray-300 rounded-lg shadow-sm font-medium text-sm'
                    >
                        {showFilter ? <FaTimes /> : <FaFilter />}
                        {showFilter ? 'Close Filters' : 'Filters'}
                    </button>

                    <div className='grid lg:grid-cols-3 grid-rows-1 gap-2'>
                        {/* Filter panel: hidden on mobile unless showFilter is true, always visible on lg+ */}
                        <div className={`${showFilter ? 'block' : 'hidden'} lg:block sm:w-fit sm:h-fit lg:py-4 shadow-2xl rounded-lg bg-white/40`}>
                            <h1 className='text-2xl px-2 border-b-2 border-gray-300 font-semibold'>Filter Buses</h1>

                            <div className='ml-2 mt-2 border-b border-gray-400 py-2'>
                                <h3 className='text-md font-semibold text-gray-900 mb-2'>Bus Type</h3>
                                <div className='grid grid-cols-2 sm:flex sm:flex-wrap ml-2 mt-2 gap-2'>
                                    {TYPE_FILTERS.map((label) => {
                                        const id = label.toLowerCase()
                                        return (
                                            <label key={id} htmlFor={id} className={checkboxLabelClass}>
                                                <input
                                                    type='checkbox'
                                                    id={id}
                                                    name={id}
                                                    value={label}
                                                    checked={typeFilters.includes(label)}
                                                    onChange={toggleValue(setTypeFilters)}
                                                    className='w-4 h-4 accent-blue-600 cursor-pointer'
                                                />
                                                <span className='text-sm font-medium'>{label}</span>
                                            </label>
                                        )
                                    })}
                                </div>
                            </div>

                            <div className='ml-2 mt-2 border-b border-gray-400 py-2'>
                                <h3 className='text-md font-semibold text-gray-900 mb-2'>Bus Amenities</h3>
                                <div className='grid grid-cols-2 sm:flex sm:flex-wrap gap-2'>
                                    {AMENITY_FILTERS.map((label) => {
                                        const id = label.toLowerCase().replace(/\s+/g, '-')
                                        return (
                                            <label key={id} htmlFor={id} className={checkboxLabelClass}>
                                                <input
                                                    type='checkbox'
                                                    id={id}
                                                    name={id}
                                                    value={label}
                                                    checked={busAmenities.includes(label)}
                                                    onChange={toggleValue(setBusAmenities)}
                                                    className='w-4 h-4 accent-blue-600 cursor-pointer'
                                                />
                                                <span className='text-sm font-medium'>{label}</span>
                                            </label>
                                        )
                                    })}
                                </div>
                            </div>
                        </div>

                        <div className='lg:col-span-2'>
                            <div className='flex flex-col gap-2'>
                                {visibleBuses.length === 0 && (
                                    <div className='bg-white rounded-2xl p-6 text-center text-gray-600 shadow-2xl'>
                                        {BusDetails.length === 0
                                            ? 'No buses found for this route.'
                                            : 'No buses match the selected filters.'}
                                    </div>
                                )}

                                {visibleBuses.map((value) => {
                                    const seatsLow = value?.busavailableseat < 10;
                                    return (
                                        <div key={value._id} className='bg-white shadow-2xl rounded-2xl px-3 py-3 sm:px-4 sm:py-4'>
                                            {/* Header: operator + type badges */}
                                            <div className='flex justify-between items-start gap-2'>
                                                <div className='min-w-0'>
                                                    <p className='text-[11px] text-gray-500 italic truncate'>{value?.busnumber}</p>
                                                    <h1 className='font-semibold text-gray-900 text-sm sm:text-base truncate'>{value?.busname}</h1>
                                                </div>
                                                <div className='flex gap-1.5 shrink-0 flex-wrap justify-end'>
                                                    <span className='bg-blue-50 text-blue-700 text-[10px] sm:text-[11px] font-medium px-2 sm:px-2.5 py-1 rounded-full whitespace-nowrap'>
                                                        {value?.busac ? "AC" : "Non-AC"}
                                                    </span>
                                                    <span className='bg-blue-50 text-blue-700 text-[10px] sm:text-[11px] font-medium px-2 sm:px-2.5 py-1 rounded-full whitespace-nowrap'>
                                                        {value?.busType}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Route timeline */}
                                            <div className='flex items-center gap-1.5 sm:gap-2 mt-3 sm:mt-4'>
                                                <span className='text-base sm:text-lg font-semibold shrink-0'>{value?.departuretime}</span>
                                                <div className='flex-1 flex items-center gap-1 text-gray-400 min-w-0'>
                                                    <div className='flex-1 border-t border-dashed border-gray-300' />
                                                    <FaBus className='text-xs shrink-0' />
                                                    <div className='flex-1 border-t border-dashed border-gray-300' />
                                                </div>
                                                <span className='text-base sm:text-lg font-semibold shrink-0'>
                                                    {value?.arrivaltime}
                                                    {value?.nextDay && <sup className='text-[10px] text-red-500 ml-0.5'>+1</sup>}
                                                </span>
                                            </div>

                                            {/* Duration + seats */}
                                            <div className='flex justify-between items-center text-[11px] sm:text-xs text-gray-600 mt-1'>
                                                <span className='flex items-center gap-1'>
                                                    <FaRegClock />
                                                    {TimeCalculation(String((value?.duration / 3600).toFixed(2)))}
                                                </span>
                                                <span className={`px-2 sm:px-2.5 py-0.5 rounded-full font-medium whitespace-nowrap ${seatsLow ? 'bg-amber-50 text-amber-700' : 'bg-green-50 text-green-700'}`}>
                                                    {value?.busavailableseat} seats left
                                                </span>
                                            </div>

                                            {/* Offer banner */}
                                            <div className='flex items-center gap-2 bg-blue-50 rounded-lg px-2.5 sm:px-3 py-2 mt-3'>
                                                <FaTag className='text-blue-500 text-[10px] shrink-0' />
                                                <p className='text-[10px] sm:text-[11px] text-blue-800'>Minimum 10% off on return ticket</p>
                                            </div>

                                            {/* Price + CTA */}
                                            <div className='flex justify-between items-center border-t border-gray-100 pt-3 mt-3'>
                                                <div>
                                                    <span className='text-base sm:text-lg font-semibold text-gray-900'>
                                                        &#8377;{getBusPriceDisplay(value)}
                                                    </span>
                                                    <span className='text-[10px] sm:text-[11px] text-gray-500'> onwards</span>
                                                </div>
                                                <Button
                                                    text='View Seats'
                                                    className='bg-red-500 text-white px-4 sm:px-5 py-2 rounded-lg text-sm'
                                                    style={{ width: "fit-content" }}
                                                    onClick={() => handleViewSeats(value)}
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>}

            <BusSeatPage
                isOpen={isSeatModalOpen}
                onClose={closeSeatModal}
                bus={selectedBus}
            />
        </>
    )
}

export default BusViewPage