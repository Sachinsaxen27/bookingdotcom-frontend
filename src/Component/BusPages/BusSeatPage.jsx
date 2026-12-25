import React, { useEffect, useState, useContext, useCallback } from 'react';
import { FaTimes } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import BookingAPIState from '../../Context/BookingAPIState';
import BusSeatMap3D from './BusSeatMap3D';
import { seatPrice } from '../../Utills/buildBusLayout';
import { getSeats, toJourneyDate } from '../../Utills/seatApi';
import { seatInfoMap, allowedGendersForSelection } from '../../Utills/seatRules';

const MAX_SEATS = 6;
const POLL_MS = 15000;   // refresh live seat status while the modal is open

function BusSeatPage({ isOpen, onClose, bus }) {
    const { DistanceTimeDate } = useContext(BookingAPIState);
    const [show, setShow] = useState(false);
    const [selectedSeats, setSelectedSeats] = useState([]);
    const [seatInfo, setSeatInfo] = useState(null);   // null = still loading
    const [loadError, setLoadError] = useState('');
    const [notice, setNotice] = useState('');
    const router = useNavigate();

    // const journeyDate = toJourneyDate(DistanceTimeDate?.date);
    const journeyDate = bus?.journeyDate || toJourneyDate(DistanceTimeDate?.date);

    const loadSeats = useCallback(async () => {
        if (!bus?._id) return;
        if (!journeyDate) { setLoadError('Travel date is missing. Please search again.'); return; }
        try {
            const data = await getSeats(bus._id, journeyDate, bus.cityfrom, bus.cityto);
            // const data = await getSeats(bus._id, journeyDate);
            setSeatInfo(seatInfoMap(data.seats));
            setLoadError('');
        } catch (err) {
            setLoadError(err.message || 'Could not load seat availability.');
        }
    }, [bus?._id, journeyDate, bus?.cityfrom, bus?.cityto]);
    // }, [bus?._id, journeyDate]);

    useEffect(() => {
        if (isOpen) {
            requestAnimationFrame(() => setShow(true));
        } else {
            setShow(false);
            setSelectedSeats([]);
            setSeatInfo(null);
            setLoadError('');
            setNotice('');
        }
    }, [isOpen]);

    // load live seat status when the modal opens, then keep it fresh
    useEffect(() => {
        if (!isOpen || !bus?._id) return undefined;
        setSeatInfo(null);
        loadSeats();
        const timer = setInterval(loadSeats, POLL_MS);
        return () => clearInterval(timer);
    }, [isOpen, bus?._id, loadSeats]);

    // a selected seat that someone else just took is removed from the selection
    useEffect(() => {
        if (!seatInfo) return;
        const lost = selectedSeats.filter((s) => seatInfo[s.id]?.status !== 'AVAILABLE');
        if (lost.length) {
            setSelectedSeats((prev) => prev.filter((s) => seatInfo[s.id]?.status === 'AVAILABLE'));
            setNotice(`Seat ${lost.map((s) => s.id).join(', ')} was just taken. Please choose another seat.`);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [seatInfo]);

    if (!isOpen) return null;

    const totalSeats = bus?.bustotalseat || 0;
    const availableCount = seatInfo ? Object.values(seatInfo).filter((i) => i.status === 'AVAILABLE').length : null;

    // same signature as before: (id, index, seatType)
    const toggleSeat = (seatId, seatIndex, type) => {
        const info = seatInfo?.[seatId];
        if (!info || info.status !== 'AVAILABLE') return;   // booked / being booked / unknown
        const already = selectedSeats.some((seat) => seat.id === seatId);
        if (!already && selectedSeats.length >= MAX_SEATS) {
            setNotice(`You can book up to ${MAX_SEATS} seats at a time.`);
            return;
        }
        setNotice('');
        setSelectedSeats((prev) =>
            already
                ? prev.filter((seat) => seat.id !== seatId)
                : [...prev, { id: seatId, index: seatIndex, seatType: type }]
        );
    };
    const totalPrice = Math.round(selectedSeats.reduce((sum, seat) => sum + seatPrice(bus, seat.seatType), 0) * 100) / 100;
    // const totalPrice = selectedSeats.reduce((sum, seat) => sum + seatPrice(bus, seat.seatType), 0);

    // gender limits for the current selection (a pair selected together has no limit)
    const allowed = seatInfo ? allowedGendersForSelection(seatInfo, selectedSeats.map((s) => s.id)) : {};
    const limitOf = (id) => (allowed[id]?.length === 1 ? (allowed[id][0] === 'FEMALE' ? 'Women only' : 'Men only') : null);
    const restricted = selectedSeats.filter((s) => limitOf(s.id));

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
                    <div className='px-3 pt-3'>
                        <BusSeatMap3D
                            bus={bus}
                            selectedSeats={selectedSeats}
                            onSeatClick={toggleSeat}
                            seatInfo={seatInfo}
                            error={loadError}
                            onRetry={loadSeats}
                        />
                        <p className='mt-2 text-center text-xs text-gray-500'>
                            Drag to rotate · scroll / pinch to zoom · tap a seat to select
                        </p>
                    </div>

                    <div className='px-4 py-3 space-y-2'>
                        <p className='text-sm text-gray-600'>
                            {availableCount === null ? 'Checking availability…' : `${availableCount} of ${totalSeats} seats available`}
                        </p>

                        {notice && <p role='alert' className='rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800'>{notice}</p>}

                        {selectedSeats.length > 0 && (
                            <div className='flex flex-wrap gap-2'>
                                {selectedSeats.map((s) => {
                                    // console.log(s, bus)
                                    return (
                                        <button
                                            key={s.id}
                                            type='button'
                                            onClick={() => toggleSeat(s.id, s.index, s.seatType)}
                                            className='flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-200 px-3 py-1 text-xs font-medium text-blue-700'
                                        >
                                            {s.id} · ₹{seatPrice(bus, s.seatType)}
                                            {limitOf(s.id) && <span className='rounded-full bg-purple-100 px-1.5 text-[10px] text-purple-700'>{limitOf(s.id)}</span>}
                                            <span aria-hidden>✕</span>
                                        </button>
                                    )
                                })}
                            </div>
                        )}

                        {restricted.length > 0 && (
                            <p className='rounded-lg bg-purple-50 px-3 py-2 text-xs text-purple-800'>
                                {restricted.map((s) => s.id).join(', ')} {restricted.length > 1 ? 'are' : 'is'} next to another passenger&apos;s berth, so
                                the passenger gender on the next page must match. Book both berths of a pair together to travel with someone of a different gender.
                            </p>
                        )}
                    </div>
                </div>

                {/* Sticky footer */}
                <div className='sticky bottom-0 bg-white border-t px-4 py-3 flex items-center justify-between gap-3 rounded-b-2xl'>
                    <div>
                        <p className='text-xs text-gray-500'>{selectedSeats.length} seat{selectedSeats.length !== 1 ? 's' : ''} selected</p>
                        <p className='text-lg font-semibold text-gray-900'>₹{totalPrice || 0}</p>
                    </div>
                    <button
                        disabled={selectedSeats.length === 0 || !seatInfo || Boolean(loadError)}
                        className={`px-6 py-2.5 rounded-lg text-sm font-medium transition-colors ${selectedSeats.length === 0 || !seatInfo || loadError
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