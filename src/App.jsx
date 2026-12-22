
import Home from './Component/Home/Home'
import NavBar from './Component/NavBar'
import BookingState from './Context/BookingState'
import Signup from './Component/Login/Signup'
import Login from './Component/Login/Login'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import BusViewPage from './Component/BusPages/BusViewPage'
import { useEffect, useState } from 'react'
import Loading from './Modal/Loading'
import PaymentPage from './Component/DetailsOrPayment/PaymentPage'
import PassangerBusInfoBillingPage from './Component/DetailsOrPayment/PassangerBusInfoBillingPage'
import Profile from './Component/Profile/Profile'
import BookingSuccess from './Component/DetailsOrPayment/BookingSuccess'
function App() {
  const [isLoading, setIsloading] = useState(true)
  useEffect(() => {
    setTimeout(() => {
      setIsloading(false)
    }, 2000)
  }, [])
  return (
    <>
      <BookingState>
        {isLoading ? <Loading text="Loading the App" />
          : <Router>
            <NavBar />
            <Routes>
              <Route path="/" element={<Home />} />
              <Route exact path="/signup" element={<Signup />} />
              <Route exact path="/login" element={<Login />} />
              <Route exact path='/view-route-bus' element={<BusViewPage />} />
              <Route exact path='/passenger-billing-info' element={<PassangerBusInfoBillingPage />} />
              <Route exact path='/confirm-ticket' element={<PaymentPage />} />
              <Route exact path="/user-profile" element={<Profile />} />
              <Route path="/booking-success/:bookingId" element={<BookingSuccess />} />
            </Routes>
          </Router>}
        <ToastContainer
          position="top-right"
          autoClose={5000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick={false}
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="light"
        />
      </BookingState>
    </>
  )
}

export default App
