import { useEffect, useState } from "react"
import { io } from "socket.io-client"
import axios from "axios"
import "../styles/Kitchen.css"



export default function KitchenDashboard() {
  const socket = io("http://localhost:5000")
  const [orders, setOrders] = useState([])

  // LOAD ORDERS
  const fetchOrders = async () => {
    const res = await axios.get("http://localhost:5000/api/orders")
    setOrders(res.data)
  }

useEffect(() => {

  socket.on("new-order", order => {
    setOrders(prev => [order, ...prev])
  })

  socket.on("order-updated", updatedOrder => {
    setOrders(prev =>
      prev.map(o =>
        o._id === updatedOrder._id ? updatedOrder : o
      )
    )
  

  return () => {
    socket.off("new-order")
    socket.off("order-updated")
  }
}, [])
  const updateStatus = async (id, newStatus) => {
  const token = localStorage.getItem("token")

  await fetch(`http://localhost:5000/api/orders/${id}/status`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ status: newStatus })
  })
}

}, [])

  const playSound = () => {
    const audio = new Audio("/bell.mp3")
    audio.play()
  }

  const changeStatus = async (id, status) => {
    const token = localStorage.getItem("token")

    await axios.put(
      `http://localhost:5000/api/orders/${id}/status`,
      { status },
      { headers: { Authorization: `Bearer ${token}` } }
    )
  }

  const columns = ["pending","preparing","ready","served"]

  return (
    <div className="kitchen">

      {columns.map(col => (
        <div key={col} className="column">
          <h2>{col.toUpperCase()}</h2>

          {orders
            .filter(o => o.status === col)
            .map(order => (
              <div key={order._id} className="order-card">

                <h3>Table {order.tableNumber}</h3>

                {order.cart.map((item,i) => (
                  <p key={i}>
                    {item.name} x {item.quantity}
                  </p>
                ))}

                <div className="actions">

                  {col === "pending" &&
                    <button onClick={()=>changeStatus(order._id,"preparing")}>
                      Start
                    </button>
                  }

                  {col === "preparing" &&
                    <button onClick={()=>changeStatus(order._id,"ready")}>
                      Ready
                    </button>
                  }

                  {col === "ready" &&
                    <button onClick={()=>changeStatus(order._id,"served")}>
                      Served
                    </button>
                  }

                </div>

              </div>
          ))}
        </div>
      ))}

    </div>
  )
}