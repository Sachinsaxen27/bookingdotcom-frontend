import React, { useEffect, useState,useContext} from 'react';
import { FaTimes } from "react-icons/fa";
import { PiSteeringWheelFill } from "react-icons/pi";
import { MdEventSeat, MdAirlineSeatFlat } from "react-icons/md";
import { useNavigate } from 'react-router-dom';
import BookingAPIState from '../../Context/BookingAPIState';
function BusSeatPage({ isOpen, onClose, bus }) {
    const context=useContext(BookingAPIState)
    const [show, setShow] = useState(false);
    const [selectedSeats, setSelectedSeats] = useState([]);
    const router = useNavigate()
    useEffect(() => {
        if (isOpen) {
            requestAnimationFrame(() => setShow(true));
        } else {
            setShow(false);
            setSelectedSeats([]);
        }
    }, [isOpen]);

    if (!isOpen) return null;
    // console.log(typeof(bus?.seaterSeats))
    const isSleeper = bus?.bustype === "Sleeper";
    const isSeater = bus?.bustype === "Seater";
    const totalSeats = bus?.bustotalseat || 0;
    const bookedCount = bus?.busbookedseat || 0;
    const basePrice = isSleeper ? bus?.bussleeperprice : bus?.bussittingprice;
    const isBooked = (seatNumber) => seatNumber < bookedCount;

    const toggleSeat = (seatId, seatIndex, type) => {
        if (isBooked(seatIndex)) return;
        // console.log(selectedSeats)
        setSelectedSeats((prev) =>
            prev.some((seat) => seat.id === seatId)
                ? prev.filter((seat) => seat.id !== seatId)
                : [...prev, { id: seatId, index: seatIndex, seatType: type }]
        );
    };

    const totalPrice = selectedSeats.length * basePrice;

    // ---------- SEATER LAYOUT (5 per row: 2 | aisle | 3) ----------
    // NOTE: styling updated to match the screenshot reference (bigger cards,
    // more breathing room, larger icon). Only this section changed.
    const seatsPerRow = 5;
    const totalRows = Math.ceil(totalSeats / seatsPerRow);

    const seaterLabel = (seatNumber) => {
        const row = Math.floor(seatNumber / seatsPerRow) + 1;
        const col = String.fromCharCode(65 + (seatNumber % seatsPerRow));
        return `${col}${row}`;
    };

    const seaterClasses = (seatNumber) => {
        const base = 'w-14 h-16 flex flex-col items-center justify-center gap-1 rounded-xl border transition-all duration-150 shadow-sm';
        if (isBooked(seatNumber)) return `${base} bg-gray-300 border-gray-300 text-gray-400 cursor-not-allowed`;
        if (selectedSeats.some(seat => seat.index === seatNumber)) return `${base} bg-blue-600 border-blue-600 text-white scale-105 shadow-md`;
        return `${base} bg-white border-gray-200 text-gray-600 hover:border-blue-400 hover:bg-blue-50 cursor-pointer`;
    };

    const renderSeaterSeat = ({ seatNumber, exists }) =>
        exists ? (
            <button
                key={seatNumber}
                type='button'
                onClick={() => toggleSeat(seaterLabel(seatNumber), seatNumber, 'seater')}
                disabled={isBooked(seatNumber)}
                title={`${seaterLabel(seatNumber)} · ₹${basePrice}`}
                className={seaterClasses(seatNumber)}
            >
                <MdEventSeat size={20} />
                <span className='text-[10px] leading-none font-medium'>{seaterLabel(seatNumber)}</span>
            </button>
        ) : (
            <div key={seatNumber} className='w-14 h-16' />
        );

    const renderSeaterBus = () => (
        <div className='w-full max-w-md mx-auto px-2'>
            <div className='relative bg-linear-to-b from-slate-100 to-gray-50 rounded-t-[2.5rem] rounded-b-2xl border-2 border-gray-300 shadow-md overflow-hidden'>
                {/* Front / driver cabin */}
                <div className='bg-slate-200/70 border-b-2 border-dashed border-gray-300 px-5 py-3'>
                    <div className='flex justify-between items-center'>
                        <div>
                            <p className='font-semibold text-sm text-gray-700'>Front</p>
                            <p className='text-[10px] text-gray-400 uppercase tracking-wide'>Entry · Driver side</p>
                        </div>
                        <div className='flex items-center gap-2 bg-white/70 rounded-full px-3 py-1.5 border border-gray-200'>
                            <PiSteeringWheelFill size={22} className='text-gray-500' />
                            <span className='text-[10px] text-gray-500 font-medium'>Driver</span>
                        </div>
                    </div>
                </div>

                {/* Seat cabin */}
                <div className='relative px-4 py-5'>

                    <div className='flex flex-col gap-3'>
                        {Array.from({ length: totalRows }).map((_, rowIndex) => {
                            const rowSeats = Array.from({ length: seatsPerRow }).map((__, col) => {
                                const seatNumber = rowIndex * seatsPerRow + col;
                                return { seatNumber, exists: seatNumber < totalSeats };
                            });

                            return (
                                <div key={rowIndex} className='flex items-center justify-center'>
                                    <div className='flex gap-2.5'>
                                        {rowSeats.slice(0, 2).map(renderSeaterSeat)}
                                    </div>
                                    <div className='w-12 shrink-0' ></div>
                                    <div className='flex gap-2.5'>
                                        {rowSeats.slice(2, 5).map(renderSeaterSeat)}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Back of bus */}
                <div className='bg-gray-200/70 border-t-2 border-dashed border-gray-300 px-5 py-2.5 text-center'>
                    <p className='text-[10px] text-gray-400 uppercase tracking-wide font-medium'>Back of Bus</p>
                </div>
            </div>
        </div>
    );

    // ---------- SLEEPER LAYOUT (UNCHANGED) ----------
    // Each row = 1 single berth + 2 double berth = 3 seats/row.
    // Rows are split across Lower deck and Upper deck.
    const berthsPerRow = 3;
    const totalSleeperRows = Math.ceil(totalSeats / berthsPerRow);
    const lowerRows = Math.ceil(totalSleeperRows / 2);
    const upperRows = totalSleeperRows - lowerRows;

    const sleeperLabel = (seatNumber, deck) => {
        const prefix = deck === 'lower' ? 'L' : 'U';
        return `${prefix}${seatNumber + 1}`;
    };

    const sleeperClasses = (seatNumber, wide) => {
        const base = `border rounded-lg ${wide ? 'w-12' : 'w-10'} h-14 flex flex-col items-center justify-center gap-0.5 transition-all duration-150 shadow-sm`;
        if (isBooked(seatNumber)) return `${base} bg-gray-300 border-gray-300 text-gray-400 cursor-not-allowed`;
        if (selectedSeats.some(seat => seat.index === seatNumber)) return `${base} bg-blue-600 border-blue-600 text-white scale-105 shadow-md`;
        return `${base} bg-white border-gray-300 text-gray-600 hover:border-blue-400 hover:bg-blue-50 cursor-pointer`;
    };

    const renderSleeperDeck = (deckLabel, deckRows, startSeatNumber) => {
        let seatCounter = startSeatNumber;

        return (
            <div className='flex flex-col gap-2'>
                {/* <p className='text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wide'>{deckLabel} Deck</p> */}
                <div className='flex flex-col gap-2'>
                    {Array.from({ length: deckRows }).map((_, rowIndex) => {
                        // single berth (1 seat)
                        const singleSeat = seatCounter;
                        const singleExists = singleSeat < totalSeats;
                        seatCounter += 1;

                        // double berth (2 seats)
                        const doubleSeatA = seatCounter;
                        const doubleExistsA = doubleSeatA < totalSeats;
                        seatCounter += 1;

                        const doubleSeatB = seatCounter;
                        const doubleExistsB = doubleSeatB < totalSeats;
                        seatCounter += 1;

                        return (
                            <div key={rowIndex} className='flex justify-between items-center px-2'>
                                {/* single berth column */}
                                {singleExists ? (
                                    <button
                                        type='button'
                                        onClick={() =>
                                            toggleSeat(
                                                sleeperLabel(singleSeat, deckLabel.toLowerCase()),
                                                singleSeat,
                                                'sleeper'
                                            )
                                        }
                                        disabled={isBooked(singleSeat)}
                                        title={`${sleeperLabel(singleSeat, deckLabel.toLowerCase())} · ₹${basePrice}`}
                                        className={sleeperClasses(singleSeat, false)}
                                    >
                                        <MdAirlineSeatFlat size={16} />
                                        <span className='text-[7px] leading-none'>{sleeperLabel(singleSeat, deckLabel.toLowerCase())}</span>
                                    </button>
                                ) : <div className='w-8 h-14' />}

                                {/* gap */}
                                <div className='flex-1' />

                                {/* double berth column */}
                                <div className='flex gap-1.5'>
                                    {[[doubleSeatA, doubleExistsA], [doubleSeatB, doubleExistsB]].map(([seatNum, exists]) =>
                                        exists ? (
                                            <button
                                                key={seatNum}
                                                type='button'
                                                onClick={() =>
                                                    toggleSeat(
                                                        sleeperLabel(seatNum, deckLabel.toLowerCase()),
                                                        seatNum,
                                                        'sleeper'
                                                    )
                                                }
                                                disabled={isBooked(seatNum)}
                                                title={`${sleeperLabel(seatNum, deckLabel.toLowerCase())} · ₹${basePrice}`}
                                                className={sleeperClasses(seatNum, true)}
                                            >
                                                <MdAirlineSeatFlat size={16} />
                                                <span className='text-[7px] lea ding-none'>{sleeperLabel(seatNum, deckLabel.toLowerCase())}</span>
                                            </button>
                                        ) : <div key={seatNum} className='w-16 h-14' />
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        );
    };
    const HybridsleeperClasses = (seatNumber, wide) => {
        const base = `border rounded-lg ${wide ? 'w-12' : 'w-10'} h-14 flex flex-col items-center justify-center gap-0.5 transition-all duration-150 shadow-sm`;
        if (isBooked(seatNumber)) return `${base} bg-gray-300 border-gray-300 text-gray-400 cursor-not-allowed`;
        if (selectedSeats.some(seat => seat.index === seatNumber)) return `${base} bg-blue-600 border-blue-600 text-white scale-105 shadow-md`;
        return `${base} bg-white border-gray-300 text-gray-600 hover:border-blue-400 hover:bg-blue-50 cursor-pointer`;
    };
    const renderHybridSleeperbus = (deckLabel, deckRows, startSeatNumber) => {
        let seatCounter = startSeatNumber;

        return (
            <div className='flex flex-col gap-2'>
                {/* <p className='text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wide'>{deckLabel} Deck</p> */}
                <div className='flex flex-col gap-2'>
                    {Array.from({ length: deckRows }).map((_, rowIndex) => {
                        // single berth (1 seat)
                        const singleSeat = seatCounter;
                        const singleExists = singleSeat < totalSeats;
                        seatCounter += 1;

                        // double berth (2 seats)
                        const doubleSeatA = seatCounter;
                        const doubleExistsA = doubleSeatA < totalSeats;
                        seatCounter += 1;

                        const doubleSeatB = seatCounter;
                        const doubleExistsB = doubleSeatB < totalSeats;
                        seatCounter += 1;

                        return (
                            <div key={rowIndex} className='flex justify-between items-center px-2'>
                                {/* single berth column */}
                                {singleExists ? (
                                    <button
                                        type='button'
                                        onClick={() =>
                                            toggleSeat(
                                                sleeperLabel(singleSeat, deckLabel.toLowerCase()),
                                                singleSeat,
                                                'sleeper'
                                            )
                                        }
                                        disabled={isBooked(singleSeat)}
                                        title={`${sleeperLabel(singleSeat, deckLabel.toLowerCase())} · ₹${basePrice}`}
                                        className={sleeperClasses(singleSeat, false)}
                                    >
                                        <MdAirlineSeatFlat size={16} />
                                        <span className='text-[7px] leading-none'>{sleeperLabel(singleSeat, deckLabel.toLowerCase())}</span>
                                    </button>
                                ) : <div className='w-8 h-14' />}

                                {/* gap */}
                                <div className='flex-1'></div>

                                {/* double berth column */}
                                <div className='flex gap-1.5'>
                                    {deckLabel === "Lower" && Array.from({
                                        length: Math.min(
                                            2,
                                            Math.max(
                                                0,
                                                (bus?.seaterSeats || 0) - rowIndex * 2
                                            )
                                        )
                                    })?.map((seat, index) => {
                                        // console.log(index)
                                        return <button
                                            key={index}
                                            type='button'
                                            onClick={() =>
                                                toggleSeat(
                                                    sleeperLabel(seat, deckLabel.toLowerCase()),
                                                    seat,
                                                    'sleeper'
                                                )
                                            }
                                            disabled={isBooked(seat)}
                                            title={`${sleeperLabel(seat, deckLabel.toLowerCase())} · ₹${basePrice}`}
                                            className={`w-fit h-fit bg-none border-none shadow-none ${HybridsleeperClasses(seat, true)}`}
                                        >
                                            <MdEventSeat size={16} />
                                            <span className='text-[7px] lea ding-none'>{sleeperLabel(seat, deckLabel.toLowerCase())}</span>
                                        </button>
                                    })}
                                    {/* {[[doubleSeatA, doubleExistsA], [doubleSeatB, doubleExistsB]].map(([seatNum, exists]) =>
                                        exists ? (
                                            <button
                                                key={seatNum}
                                                type='button'
                                                onClick={() =>
                                                    toggleSeat(
                                                        sleeperLabel(seatNum, deckLabel.toLowerCase()),
                                                        seatNum,
                                                        'sleeper'
                                                    )
                                                }
                                                disabled={isBooked(seatNum)}
                                                title={`${sleeperLabel(seatNum, deckLabel.toLowerCase())} · ₹${basePrice}`}
                                                className={sleeperClasses(seatNum, true)}
                                            >
                                                <MdAirlineSeatFlat size={16} />
                                                <span className='text-[7px] lea ding-none'>{sleeperLabel(seatNum, deckLabel.toLowerCase())}</span>
                                            </button>
                                        ) : <div key={seatNum} className='w-16 h-14' />
                                    )} */}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        );
    };

    const GotoBillingPage = () => {
        const selectedSeatDetails = [selectedSeats, bus]
        // console.log(selectedSeatDetails)
        sessionStorage.setItem("SelectedSeatDetails", JSON.stringify(selectedSeatDetails))
        router('/passenger-billing-info')
    }
    return (
        <div className='fixed inset-0 z-50 flex items-end lg:items-center lg:justify-center'>
            <div
                className={`absolute inset-0 bg-black/50 transition-opacity duration-300 ${show ? 'opacity-100' : 'opacity-0'}`}
                onClick={onClose}
            />

            <div
                className={`relative w-full lg:max-w-2xl bg-white rounded-t-2xl lg:rounded-2xl max-h-[90vh] flex flex-col
                        transform transition-transform duration-300 ease-out
                        ${show ? 'translate-y-0' : 'translate-y-full'}`}
            >
                {/* Header */}
                <div className='sticky top-0 bg-white flex justify-between items-center px-4 py-3 border-b z-10'>
                    <div>
                        <h2 className='font-semibold text-lg leading-tight'>{bus?.busname}</h2>
                        <p className='text-xs text-gray-500'>{bus?.busoperator} · {bus?.bustype}</p>
                    </div>
                    <button onClick={onClose} className='p-2 rounded-full hover:bg-gray-100'>
                        <FaTimes />
                    </button>
                </div>

                <div className='overflow-y-auto flex-1'>
                    {/* Legend */}
                    <div className='flex flex-wrap gap-4 px-4 py-3 text-xs text-gray-600 border-b'>
                        <div className='flex items-center gap-1.5'>
                            <div className='w-4 h-4 rounded border border-gray-300 bg-white' />
                            Available
                        </div>
                        <div className='flex items-center gap-1.5'>
                            <div className='w-4 h-4 rounded bg-blue-600' />
                            Selected
                        </div>
                        <div className='flex items-center gap-1.5'>
                            <div className='w-4 h-4 rounded bg-gray-300' />
                            Booked
                        </div>
                    </div>

                    {/* Seat map */}
                    <div className="w-full px-2 py-2">
                        <div>
                            <div className='mt-3'>
                                {isSleeper ? (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                                        {/* Lower Deck Bus */}
                                        <div className="bg-gray-50 rounded-2xl border-2 border-gray-300 p-4 shadow-sm">
                                            <div className="flex justify-between items-center border-b border-dashed pb-3">
                                                <p className="font-semibold text-sm">Lower Deck</p>
                                                <PiSteeringWheelFill size={24} className="text-gray-500" />
                                            </div>

                                            <div className="mt-3">
                                                {renderSleeperDeck("Lower", lowerRows, 0)}
                                            </div>
                                        </div>

                                        {/* Upper Deck Bus */}
                                        {upperRows > 0 && (
                                            <div className="bg-gray-50 rounded-2xl border-2 border-gray-300 p-4 shadow-sm">
                                                <div className="flex justify-between items-center border-b border-dashed pb-3">
                                                    <p className="font-semibold text-sm mb-1">Upper Deck</p>
                                                </div>

                                                <div className="mt-3">
                                                    {renderSleeperDeck("Upper", upperRows, lowerRows * berthsPerRow)}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    !isSeater ? <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                                        {/* Lower Deck Bus */}
                                        <div className="bg-gray-50 rounded-2xl border-2 border-gray-300 p-4 shadow-sm">
                                            <div className="flex justify-between items-center border-b border-dashed pb-3">
                                                <p className="font-semibold text-sm">Lower Deck</p>
                                                <PiSteeringWheelFill size={24} className="text-gray-500" />
                                            </div>

                                            <div className="mt-3">
                                                {renderHybridSleeperbus("Lower", 7, 0)}
                                            </div>
                                        </div>

                                        {/* Upper Deck Bus */}
                                        {upperRows > 0 && (
                                            <div className="bg-gray-50 rounded-2xl border-2 border-gray-300 p-4 shadow-sm">
                                                <div className="flex justify-between items-center border-b border-dashed pb-3">
                                                    <p className="font-semibold text-sm mb-1">Upper Deck</p>
                                                </div>

                                                <div className="mt-3">
                                                    {renderHybridSleeperbus("Upper", upperRows, 7 * berthsPerRow)}
                                                </div>
                                            </div>
                                        )}
                                    </div> : renderSeaterBus()
                                )}
                            </div>

                        </div>
                    </div>

                    {/* Selected seats summary */}
                    <div className='px-4 pb-4'>
                        <p className='text-sm text-gray-600'>
                            {bus?.busavailableseat} of {totalSeats} seats availables
                        </p>
                    </div>
                </div>

                {/* Sticky footer */}
                <div className='sticky bottom-0 bg-white border-t px-4 py-3 flex items-center justify-between gap-3'>
                    <div>
                        <p className='text-xs text-gray-500'>{selectedSeats.length} seat{selectedSeats.length !== 1 ? 's' : ''} selected</p>
                        <p className='text-lg font-semibold text-gray-900'>₹{totalPrice || 0}</p>
                    </div>
                    <button
                        disabled={selectedSeats.length === 0}
                        className={`px-6 py-2.5 rounded-lg text-sm font-medium transition-colors ${selectedSeats.length === 0
                            ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                            : 'bg-red-500 text-white hover:bg-red-600'
                            }`}
                        onClick={GotoBillingPage}
                    >
                        Continue
                    </button>
                </div>
            </div>
        </div>
    );
}

export default BusSeatPage;