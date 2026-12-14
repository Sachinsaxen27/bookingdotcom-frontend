import React, { useState } from 'react'
import trainIn from '../../images/train1.png'
import busIn from '../../images/bus1.png'
import cities from '../../assets/Cities.json';
import Button from '../../Modal/Button';
import BookingAPIState from '../../Context/BookingAPIState';
import plane from '../../images/plane.png'
import { useContext } from 'react';
import { toast } from 'react-toastify';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
function Home() {
    const context = useContext(BookingAPIState)
    const { OpenTab, token, DistanceTimeDate, setDistanceTimeDate } = context
    const [StoreButtonAction, setStoreButtonAction] = useState('')
    const city = Object.values(cities).flat();
    const date = new Date();

    const router=useNavigate()
    const [DepartureCity, setDepartureCity] = useState({ lat: null, lon: null });
    const [ArrivalCity, setArrivalCity] = useState({ lat: null, lon: null });

    const [storeDate, setStoreDate] = useState(date.toISOString().split("T")[0]);

    const [from, setFrom] = useState({ fromCity: "", toCity: "" });
    const [filteredCities, setFilteredCities] = useState([]);
    const [showDropdown, setShowDropdown] = useState(false);

    const [to, setTo] = useState("");

    const [filteredFromCities, setFilteredFromCities] = useState([]);
    const [filteredToCities, setFilteredToCities] = useState([]);

    const [showFromDropdown, setShowFromDropdown] = useState(false);
    const [showToDropdown, setShowToDropdown] = useState(false);

    async function getCoordinates(city) {
        const response = await fetch(
            `https://nominatim.openstreetmap.org/search?city=${encodeURIComponent(
                city
            )}&country=India&format=json&limit=1`
        );

        const data = await response.json();

        if (data.length > 0) {
            return {
                lat: data[0].lat,
                lon: data[0].lon,
            };
        }

        return null;
    }

    const handleFromSearch = async (value) => {
        setFrom(prev => ({ ...prev, fromCity: value }));

        if (!value.trim()) {
            setFilteredFromCities([]);
            setShowFromDropdown(false);
            return;
        }

        const filtered = city
            .filter(cityName =>
                cityName.toLowerCase().includes(value.toLowerCase())
            )
            .slice(0, 10);

        setFilteredFromCities(filtered);
        setShowFromDropdown(filtered.length > 0);
        // const coords = await getCoordinates(filtered);

        // if (coords) {
        //     setDepartureCity({ lat: coords.lat, lon: coords.lon });
        // }
        // setFilteredFromCities(filtered);
        // setShowFromDropdown(true);
    };

    const handleToSearch = async (value) => {
        // setFrom({ ...from, toCity: value });

        // if (value.trim() === "") {
        //     setFilteredToCities([]);
        //     return;
        // }

        // const filtered = city
        //     .filter((c) =>
        //         c.toLowerCase().includes(value.toLowerCase())
        //     )
        //     .slice(0, 10);
        // const coords = await getCoordinates(filtered);

        // if (coords) {
        //     setArrivalCity({ lat: coords.lat, lon: coords.lon });
        // }
        // setFilteredToCities(filtered);
        // setShowToDropdown(true);
        setFrom(prev => ({ ...prev, toCity: value }));

        if (!value.trim()) {
            setFilteredToCities([]);
            setShowToDropdown(false);
            return;
        }

        const filtered = city
            .filter(cityName =>
                cityName.toLowerCase().includes(value.toLowerCase())
            )
            .slice(0, 10);

        setFilteredToCities(filtered);
        setShowToDropdown(filtered.length > 0);
    };

    const handleDateChange = (e) => {
        setStoreDate(e.target.value);
    }

    const handleformSubmit = async (e) => {
        e.preventDefault();

        if (!DepartureCity?.lat) {
            toast.error("Choose the city you are traveling from.")
            return
        }
        if (!ArrivalCity?.lat) {
            toast.error("Select the city where you want to go.")
            return
        }
        console.log(token)
        if (!token) {
            toast.error("Please login first")
            return
        }
        console.log("From:", from, storeDate, 'Departure City:', DepartureCity, 'Arrival City:', ArrivalCity);
        const result = await fetch(`http://router.project-osrm.org/table/v1/driving/${DepartureCity.lon},${DepartureCity.lat};${ArrivalCity.lon},${ArrivalCity.lat}?destinations=1&annotations=distance,duration`, {
            method: 'GET',
        })
        const data = await result.json()
        console.log(data?.distances[0][0])
        setDistanceTimeDate({
            distance: data?.distances[0][0], time: data?.durations[0][0], date: storeDate,from:from.fromCity,to:from.toCity
        })
        router('/view-route-bus')
        console.log("Distance and Duration:", data);
    }
    return (

        <>
            <div
                className="min-h-screen bg-cover bg-center lg:pt-20 pt-2"
                style={{
                    backgroundImage: "url('/mountain1.jpg')",
                }}
            >
                <div className='text-center lg:mt-20 mt-10 mb-8'>
                    <h1 className='lg:text-5xl text-3xl mb-2 font-semibold '>{OpenTab?.charAt(0).toUpperCase() + OpenTab?.slice(1)} booking at your fingertips.</h1>
                    <h1 className='lg:text-xl text-md '>Search, compare, and book your next journey in minutes.</h1>
                </div>
                <div className='mt-10 w-full max-w-3xl rounded-3xl bg-white/90 backdrop-blur-md shadow-2xl p-6 mx-auto '>
                    {/* <div className='bg-white p-5  rounded-lg shadow-md w-fit mx-auto '> */}
                    <form className="flex flex-col gap-4 lg:flex-nowrap flex-wrap " >
                        <div className="flex flex-row gap-5 w-full lg:flex-nowrap flex-wrap">
                            {/* From where  */}
                            <div className="relative w-full ">
                                <img
                                    src={OpenTab.toLowerCase() === 'bus' ? busIn : OpenTab.toLowerCase() === 'train' ? trainIn : plane}
                                    alt="Departure"
                                    className="absolute left-2 top-1/2 -translate-y-1/2 w-6 h-6"
                                />

                                <input
                                    type="text"
                                    placeholder="From"
                                    value={from.fromCity}
                                    onChange={(e) => handleFromSearch(e.target.value)}
                                    onFocus={() => setShowFromDropdown(true)}
                                    className="w-full border rounded-lg py-4 pl-10 pr-4"
                                    onBlur={() => setTimeout(() => setShowFromDropdown(false), 200)}
                                />

                                {showFromDropdown && filteredFromCities.length > 0 && (
                                    <div className="absolute top-full left-0 w-full bg-white border rounded-lg shadow-lg mt-1 max-h-60 overflow-y-auto z-50">
                                        {filteredFromCities.map((city, index) => (
                                            <div
                                                key={index}
                                                className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                                                // onClick={() => {
                                                //     setFrom({ ...from, fromCity: city });
                                                //     setShowFromDropdown(false);
                                                // }}
                                                onMouseDown={async () => {
                                                    setFrom(prev => ({ ...prev, fromCity: city }));
                                                    setShowFromDropdown(false);

                                                    const coords = await getCoordinates(city);
                                                    if (coords) {
                                                        setDepartureCity(coords);
                                                    }
                                                }}
                                            >
                                                {city}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                            {/* to where  */}
                            <div className="relative w-full">
                                <img
                                    src={OpenTab.toLowerCase() === 'bus' ? busIn : OpenTab.toLowerCase() === 'train' ? trainIn : plane}
                                    alt="Arrival"
                                    className="absolute left-2 top-1/2 -translate-y-1/2 w-6 h-6"
                                />

                                <input
                                    type="text"
                                    placeholder="To"
                                    value={from.toCity}
                                    onChange={(e) => handleToSearch(e.target.value)}
                                    onFocus={() => setShowToDropdown(true)}
                                    onBlur={() => setTimeout(() => setShowToDropdown(false), 200)}
                                    className="w-full border rounded-lg py-4 pl-10 pr-4"
                                />

                                {showToDropdown && filteredToCities.length > 0 && (
                                    <div className="absolute top-full left-0 w-full bg-white border rounded-lg shadow-lg mt-1 max-h-60 overflow-y-auto z-50">
                                        {filteredToCities.map((city, index) => (
                                            <div
                                                key={index}
                                                className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                                                // onClick={() => {
                                                //     setFrom({ ...from, toCity: city });
                                                //     setShowToDropdown(false);
                                                // }}
                                                onMouseDown={async () => {
                                                    setFrom(prev => ({ ...prev, toCity: city }));
                                                    setShowToDropdown(false);

                                                    const coords = await getCoordinates(city);

                                                    if (coords) {
                                                        setArrivalCity(coords);
                                                    }
                                                }}
                                            >
                                                {city}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                        </div>
                        <div className="flex mt-2 gap-2 items-center lg:flex-nowrap flex-wrap justify-between">
                            <div className='border border-gray-300 w-full justify-between  align-baseline rounded-md flex lg:flex-nowrap flex-wrap gap-2 items-center px-2'>
                                <input type='date' className="p-4 border  border-gray-300 rounded-md  border-none focus:outline-none focus:ring-2 focus:ring-blue-500" onChange={handleDateChange} value={storeDate} />

                                <div className='flex gap-2 flex-nowrap  mb-2 lg:mt-2'>
                                    <Button text="Today" disabled={StoreButtonAction === "tod"} className={`cursor-pointer   lg:w-full lg:text-xs lg:h-full w-15.5 text-[10px] h-6.75  ${StoreButtonAction === 'tod' ? "bg-blue-950" : "hover:bg-blue-600"}`} onClick={(e) => {
                                        e.preventDefault()
                                        setStoreButtonAction('tod')
                                        setStoreDate(date.toISOString().split("T")[0])
                                    }} />

                                    <Button text="Tomorrow" disabled={StoreButtonAction === "tom"} className={`cursor-pointer lg:w-full lg:h-full w-20.5 lg:text-xs  text-[10px] h-6.75  ${StoreButtonAction === 'tom' ? "bg-blue-950" : "hover:bg-blue-600"} `} onClick={(e) => {
                                        e.preventDefault()
                                        setStoreButtonAction('tom')
                                        date.setDate(date.getDate() + 1);
                                        setStoreDate(date.toISOString().split("T")[0])
                                    }
                                    } />
                                </div>
                            </div>
                            <Button text="Search" onClick={handleformSubmit} className='cursor-pointer bg-blue-800 hover:bg-blue-900 items-center w-full justify-center lg:w-fit ' action="search" />
                        </div>
                    </form>
                </div>
            </div>
        </>
    )
}

export default Home