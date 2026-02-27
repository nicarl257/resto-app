import { useEffect, useState } from "react"
import { io } from "socket.io-client"
import socket from "../socket"

function AdminPage() {
  const socket = io("http://localhost:5000")
  const [orders, setOrders] = useState([])
  const token = localStorage.getItem("adminToken")

if (!token) {
  window.location.href = "/admin-login"
}

  const fetchOrders = async () => {
    const res = await fetch("http://localhost:5000/api/orders")
    const data = await res.json()
    setOrders(data)
  }

useEffect(() => {
  fetchOrders()

  socket.on("new-order", order => {
    console.log("NEW ORDER RECEIVED", order)

    setOrders(prev => [order, ...prev])
  })

  return () => {
    socket.off("new-order")
  }
}, [])
  const updateStatus = async (id, status) => {
    await fetch(`http://localhost:5000/api/orders/${id}/status`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ status })
    })

    fetchOrders()
  }

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold">Kitchen Dashboard</h1>
      <h2>Admin Orders</h2>

      {orders.map(order => (
        <div key={order._id} style={{ border: "1px solid black", margin: 10, padding: 10 }}>
          <p><strong>Table:</strong> {order.tableNumber}</p>
          <p><strong>Status:</strong> {order.status}</p>
          <p><strong>Total:</strong> BIF {order.totalPrice}</p>

          <div>
            <button onClick={() => updateStatus(order._id, "preparing")}>
              Preparing
            </button>

            <button onClick={() => updateStatus(order._id, "ready")}>
              Ready
            </button>

            <button onClick={() => updateStatus(order._id, "served")}>
              Served
            </button>

            <button onClick={() => updateStatus(order._id, "cancelled")}>
              Cancel
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
export default AdminPage
