import React, { useEffect, useState, useContext } from 'react';
import { FaTimes } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import BookingAPIState from '../../Context/BookingAPIState';
import BusSeatMap3D from './BusSeatMap3D';          
import { seatPrice } from '../../Utills/buildBusLayout';

function BusSeatPage({ isOpen, onClose, bus }) {
    const context = useContext(BookingAPIState);
    const [show, setShow] = useState(false);
    const [selectedSeats, setSelectedSeats] = useState([]);
    const router = useNavigate();

    useEffect(() => {
        if (isOpen) {
            requestAnimationFrame(() => setShow(true));
        } else {
            setShow(false);
            setSelectedSeats([]);
        }
    }, [isOpen]);

    if (!isOpen) return null;

    const totalSeats = bus?.bustotalseat || 0;
    const bookedCount = bus?.busbookedseat || 0;
    const isBooked = (seatIndex) => seatIndex < bookedCount;

    // same signature as before: (id, index, seatType)
    const toggleSeat = (seatId, seatIndex, type) => {
        if (isBooked(seatIndex)) return;
        setSelectedSeats((prev) =>
            prev.some((seat) => seat.id === seatId)
                ? prev.filter((seat) => seat.id !== seatId)
                : [...prev, { id: seatId, index: seatIndex, seatType: type }]
        );
    };

    // price per seat type (sleeper berths use bussleeperprice, seats use bussittingprice)
    const totalPrice = selectedSeats.reduce((sum, seat) => sum + seatPrice(bus, seat.seatType), 0);

    const GotoBillingPage = () => {
        const selectedSeatDetails = [selectedSeats, bus];
        sessionStorage.setItem('SelectedSeatDetails', JSON.stringify(selectedSeatDetails));
        router('/passenger-billing-info');
    };

    return (
        <div className='fixed inset-0 z-50 flex items-end lg:items-center lg:justify-center'>
            <div
                className={`absolute inset-0 bg-black/50 transition-opacity duration-300 ${show ? 'opacity-100' : 'opacity-0'}`}
                onClick={onClose}
            />

            <div
                className={`relative w-full lg:max-w-4xl bg-white rounded-t-2xl lg:rounded-2xl max-h-[92vh] flex flex-col
                        transform transition-transform duration-300 ease-out
                        ${show ? 'translate-y-0' : 'translate-y-full'}`}
            >
                {/* Header */}
                <div className='sticky top-0 bg-white flex justify-between items-center px-4 py-3 border-b z-10 rounded-t-2xl'>
                    <div>
                        <h2 className='font-semibold text-lg leading-tight'>{bus?.busname}</h2>
                        <p className='text-xs text-gray-500'>{bus?.busoperator} · {bus?.bustype}</p>
                    </div>
                    <button onClick={onClose} className='p-2 rounded-full hover:bg-gray-100'>
                        <FaTimes />
                    </button>
                </div>

                <div className='overflow-y-auto flex-1'>
                    {/* 3D seat map (replaces renderSeaterBus / renderSleeperDeck / renderHybridSleeperbus) */}
                    <div className='px-3 pt-3'>
                        <BusSeatMap3D bus={bus} selectedSeats={selectedSeats} onSeatClick={toggleSeat} />
                        <p className='mt-2 text-center text-xs text-gray-500'>
                            Drag to rotate · scroll / pinch to zoom · tap a seat to select
                        </p>
                    </div>

                    {/* Selected seats summary */}
                    <div className='px-4 py-3 space-y-2'>
                        <p className='text-sm text-gray-600'>
                            {bus?.busavailableseat} of {totalSeats} seats available
                        </p>
                        {selectedSeats.length > 0 && (
                            <div className='flex flex-wrap gap-2'>
                                {selectedSeats.map((s) => (
                                    <button
                                        key={s.id}
                                        type='button'
                                        onClick={() => toggleSeat(s.id, s.index, s.seatType)}
                                        className='flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-200 px-3 py-1 text-xs font-medium text-blue-700'
                                    >
                                        {s.id} · ₹{seatPrice(bus, s.seatType)} <span aria-hidden>✕</span>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Sticky footer (unchanged) */}
                <div className='sticky bottom-0 bg-white border-t px-4 py-3 flex items-center justify-between gap-3 rounded-b-2xl'>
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
