import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import socket from "../socket"

function AdminPage() {
  const [orders, setOrders] = useState([])
  const navigate = useNavigate()

  const token = localStorage.getItem("token")

  useEffect(() => {
    if (!token) {
      navigate("/admin-login")
      return
    }

    fetchOrders()

    socket.on("new-order", order => {
      console.log("NEW ORDER", order)
      setOrders(prev => [order, ...prev])
    })

    return () => socket.off("new-order")

  }, [])

  const fetchOrders = async () => {
    const res = await fetch("http://localhost:5000/api/orders", {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })

    if (res.status === 401) {
      localStorage.removeItem("token")
      navigate("/admin-login")
      return
    }

    const data = await res.json()
    setOrders(data)
  }

  const updateStatus = async (id, status) => {
    const res = await fetch(`http://localhost:5000/api/orders/${id}/status`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ status })
    })

    if (res.status === 401) {
      alert("Session expired. Please login again.")
      localStorage.removeItem("token")
      navigate("/admin-login")
      return
    }

    fetchOrders()
  }

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold">Kitchen Dashboard</h1>

      {orders.map(order => (
        <div key={order._id} style={{ border: "1px solid black", margin: 10, padding: 10 }}>
          <p><strong>Table:</strong> {order.tableNumber}</p>
          <p><strong>Status:</strong> {order.status}</p>
          <p><strong>Total:</strong> BIF {order.totalPrice}</p>
          <p><strong>Ordered At:</strong> {new Date(order.createdAt).toLocaleString()}</p>

          <button onClick={() => updateStatus(order._id,"preparing")}>Preparing</button>
          <button onClick={() => updateStatus(order._id,"ready")}>Ready</button>
          <button onClick={() => updateStatus(order._id,"served")}>Served</button>
          <button onClick={() => updateStatus(order._id,"cancelled")}>Cancel</button>
        </div>
      ))}
    </div>
  )
}

export default AdminPage