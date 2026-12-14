import React, { useContext, useEffect, useState } from 'react'
import BookingAPIState from '../../Context/BookingAPIState'
import { FaArrowRight, FaFilter, FaTimes } from "react-icons/fa";
import { useNavigate } from 'react-router-dom';
import Loading from '../../Modal/Loading';
import { apiUrl } from '../../config';
import { toast } from 'react-toastify';
import Button from '../../Modal/Button'
import { FaBus, FaRegClock, FaTag } from "react-icons/fa";
import BusSeatPage from './BusSeatPage';
import { ArrivalTime, TimeCalculation } from '../../Utills/CommanFunction';
function BusViewPage() {
    const DemoBus = [{
        _id:"6b1cd632b95c3bfa30526676dd",
        cityfrom: "Kanpur",
        cityto: "Delhi",
        distance: 531,
        duration: 26760,
        busac: true,
        busamenities: ['Reading Light', 'Water Bottle', 'WiFi', 'CCTV', 'Pillow'],
        busavailableseat: 36,
        busbookedseat: 0,
        busname: "SRS Travels 6",
        busnumber: "BUS0006",
        busoperator: "MSRTC",
        bussittingprice: 0,
        bussleeperprice: 1382,
        bustotalseat: 36,
        bustype: "Sleeper",
        departuretime: "21:00"
    },
    {
        _id: "6b1cd632b95c3bfa30526676",
        busname: "Neeta Travels 1",
        busnumber: "BUS0001",
        busoperator: "IntrCity SmartBus",
        bustype: "Seater",
        busac: false,
        bustotalseat: 48,
        busavailableseat: 48,
        busbookedseat: 0,
        busamenities: [
            "CCTV",
            "USB Charger",
            "Emergency Exit",
            "GPS",
            "Water Bottle"
        ],
        bussittingprice: 453,
        bussleeperprice: 0,
        departuretime: "17:02",
        distance: 531,
        duration: 26760,
    },
    {
        _id: "BUS0004",
        busname: "Raj Travels 1",
        busnumber: "BUS0004",
        busoperator: "IntrCity SmartBus",
        bustype: "Seater+Sleeper",
        busac: true,
        bustotalseat: 48,
        busavailableseat: 48,
        sleeperSeats: 36,
        seaterSeats: 12,
        busbookedseat: 0,
        busamenities: [
            "CCTV",
            "USB Charger",
            "Emergency Exit",
            "GPS",
            "Water Bottle"
        ],
        bussittingprice: 453,
        bussleeperprice: 1382,
        departuretime: "17:02",
        cityfrom: "Kanpur",
        cityto: "Delhi",
        distance: 531,
        duration: 26760,
    }
    ]
    const context = useContext(BookingAPIState)
    const { DistanceTimeDate } = context
    const [Isloading, setIsloading] = useState(false)
    const [BusDetails, setBusDetails] = useState('')
    const [busAmenities, setBusAmenities] = useState([])
    const [showFilter, setShowFilter] = useState(false) // NEW: controls mobile filter visibility
    const router = useNavigate()

    const [selectedBus, setSelectedBus] = useState(null)
    const [isSeatModalOpen, setIsSeatModalOpen] = useState(false)

    const handleViewSeats = (bus) => {
        sessionStorage.removeItem("SelectedSeatDetails")
        setSelectedBus(bus)
        setIsSeatModalOpen(true)
    }

    const closeSeatModal = () => {
        setIsSeatModalOpen(false)
        // optional: clear selectedBus after the close animation finishes
        setTimeout(() => setSelectedBus(null), 300)
    }

    const FetchRouteBus = async () => {
        try {
            const RouteBus = await fetch(`${apiUrl}bus-route/fetch-bus-route?cityfrom=${DistanceTimeDate?.from}&cityto=${DistanceTimeDate?.to}`,
                { method: "GET" }
            )
            const data = await RouteBus.json()
            if (!data.success) {
                throw new Error(data?.msg)
            }
            setBusDetails(data?.busroute[0]?.busDetails)
            toast.success(data?.msg)
            setIsloading(false)
        } catch (error) {
            toast.error(error.message)
        }
    }

    useEffect(() => {
        if (DistanceTimeDate?.from) {
            FetchRouteBus()
        }
    }, [DistanceTimeDate])

    const handleBusAmenities = (e) => {
        const { value, checked } = e.target;
        if (checked) {
            setBusAmenities((prev) => [...prev, value]);
        } else {
            setBusAmenities((prev) => prev.filter((item) => item !== value));
        }
    };

    const getBusPriceDisplay = (bus) => {
        if (bus?.bustype === "Seater+Sleeper") {
            const prices = [bus?.bussittingprice, bus?.bussleeperprice].filter(Boolean);
            const minPrice = Math.min(...prices);
            const maxPrice = Math.max(...prices);
            return minPrice === maxPrice ? minPrice : `${minPrice} - ${maxPrice}`;
        }
        if (bus?.bustype === "Seater") return bus?.bussittingprice;
        return bus?.bussleeperprice;
    };

    return (
        <>
            {Isloading ? <Loading text='Finding your bus' />
                : <div className=' py-3 px-2 max-w-11/12 lg:w-[75%] m-auto rounded-lg'>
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

                    <div className='grid lg:grid-cols-3 grid-rows-1  gap-2 '>
                        {/* Filter panel: hidden on mobile unless showFilter is true, always visible on lg+ */}
                        <div className={`${showFilter ? 'block' : 'hidden'} lg:block  sm:w-fit sm:h-fit lg:py-4 shadow-2xl rounded-lg bg-white/40`}>
                            <h1 className='text-2xl px-2 border-b-2 border-gray-300 font-semibold'>Filter Buses</h1>
                            <div className='ml-2 mt-2 border-b border-gray-400 py-2'>
                                <h3 className='text-md font-semibold text-gray-900 mb-2'>Bus Type</h3>
                                <div className='grid grid-cols-2 sm:flex sm:flex-wrap ml-2 mt-2 gap-2'>
                                    {['AC', 'Non-AC', 'Seater', 'Sleeper'].map((label) => {
                                        const id = label.toLowerCase();
                                        return (
                                            <label
                                                key={id}
                                                htmlFor={id}
                                                className='flex items-center gap-2 w-fit px-3 py-1.5 rounded-md border border-gray-300 bg-white
                   shadow-sm cursor-pointer select-none transition-colors duration-150
                   hover:border-gray-400 hover:bg-gray-50
                   has-checked:bg-blue-50 has-checked:border-blue-400 has-checked:text-blue-700'
                                            >
                                                <input
                                                    type='checkbox'
                                                    id={id}
                                                    name={id}
                                                    className='w-4 h-4 accent-blue-600 cursor-pointer'
                                                />
                                                <span className='text-sm font-medium'>{label}</span>
                                            </label>
                                        );
                                    })}
                                </div>
                            </div>
                            <div className='ml-2 mt-2 border-b border-gray-400 py-2'>
                                <h3 className='text-md font-semibold text-gray-900 mb-2'>Bus Amenities</h3>
                                <div className='grid grid-cols-2 sm:flex sm:flex-wrap gap-2'>
                                    {["CCTV", "USB Charger", "Emergency Exit", "GPS", "Water Bottle", "Blanket"].map((label) => {
                                        const id = label.toLowerCase().replace(/\s+/g, '-');
                                        return (
                                            <label
                                                key={id}
                                                htmlFor={id}
                                                className='flex items-center gap-2 w-fit px-3 py-1.5 rounded-md border border-gray-300 bg-white
                     shadow-sm cursor-pointer select-none transition-colors duration-150
                     hover:border-gray-400 hover:bg-gray-50
                     has-checked:bg-blue-50 has-checked:border-blue-400 has-checked:text-blue-700'
                                            >
                                                <input
                                                    type='checkbox'
                                                    id={id}
                                                    name={id}
                                                    onChange={handleBusAmenities}
                                                    className='w-4 h-4 accent-blue-600 cursor-pointer'
                                                />
                                                <span className='text-sm font-medium'>{label}</span>
                                            </label>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>

                        <div className='lg:col-span-2 '>
                            <div className='flex flex-col gap-2'>
                                {DemoBus?.map((value, index) => {
                                    const seatsLow = value?.busavailableseat < 10;
                                    return (
                                        <div key={index} className='bg-white shadow-2xl rounded-2xl px-3 py-3 sm:px-4 sm:py-4'>
                                            {/* Header: operator + type badges */}
                                            <div className='flex justify-between items-start gap-2'>
                                                <div className='min-w-0'>
                                                    <p className='text-[11px] text-gray-500 italic truncate'>{value?.busoperator}</p>
                                                    <h1 className='font-semibold text-gray-900 text-sm sm:text-base truncate'>{value?.busname}</h1>
                                                </div>
                                                <div className='flex gap-1.5 shrink-0 flex-wrap justify-end'>
                                                    <span className='bg-blue-50 text-blue-700 text-[10px] sm:text-[11px] font-medium px-2 sm:px-2.5 py-1 rounded-full whitespace-nowrap'>
                                                        {value?.busac ? "AC" : "Non-AC"}
                                                    </span>
                                                    <span className='bg-blue-50 text-blue-700 text-[10px] sm:text-[11px] font-medium px-2 sm:px-2.5 py-1 rounded-full whitespace-nowrap'>
                                                        {value?.bustype}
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
                                                <span className='text-base sm:text-lg font-semibold shrink-0'>{ArrivalTime(value?.departuretime, value?.duration)}</span>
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
                                                <Button text='View Seats' className='bg-red-500 text-white px-4 sm:px-5 py-2 rounded-lg text-sm' style={{ width: "fit-content" }} onClick={() => handleViewSeats(value)} />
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